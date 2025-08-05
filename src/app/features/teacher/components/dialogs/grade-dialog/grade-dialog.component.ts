// Đường dẫn: src/app/features/teacher/components/dialogs/grade-dialog/grade-dialog.component.ts

import { Component, Inject, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TeacherService, GradeUpdatePayload, StudentGrade } from '../../../services/teacher.service';
import { Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

// Dữ liệu được truyền vào dialog
export interface GradeDialogData {
  courseId: number;
  gradeData: StudentGrade;
}

@Component({
  selector: 'app-grade-dialog',
  standalone: false,
  templateUrl: './grade-dialog.component.html',
  styleUrls: ['./grade-dialog.component.scss']
})
export class GradeDialogComponent implements OnInit, OnDestroy {
  gradeForm: FormGroup;
  isLoading = false;
  private gradeCalculationSub: Subscription | undefined;

  // Tỷ trọng điểm (có thể lấy từ API trong tương lai)
  private weights = { midterm: 0.3, final: 0.5, other: 0.2 };

  constructor(
    private fb: FormBuilder,
    private teacherService: TeacherService,
    private dialogRef: MatDialogRef<GradeDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: GradeDialogData,
    private snackBar: MatSnackBar
  ) {
    // Cập nhật validators để chặt chẽ hơn
    const scoreValidators = [
      Validators.min(0),
      Validators.max(100),
      Validators.pattern(/^[0-9]+(\.[0-9]{1,2})?$/) // Chỉ cho phép số hoặc số thập phân
    ];

    this.gradeForm = this.fb.group({
      midterm: [null, scoreValidators],
      final: [null, scoreValidators],
      other: [null, scoreValidators],
      // Trường total sẽ bị vô hiệu hóa và tự động tính toán
      total: [{ value: null, disabled: true }]
    });
  }

  ngOnInit(): void {
    if (this.data.gradeData) {
      this.gradeForm.patchValue(this.data.gradeData);
    }
    // Bắt đầu lắng nghe sự thay đổi của các điểm thành phần để tự động tính điểm tổng
    this.subscribeToGradeChanges();
  }

  ngOnDestroy(): void {
    // Hủy subscription khi dialog đóng
    this.gradeCalculationSub?.unsubscribe();
  }

  // Tự động tính điểm tổng
  private subscribeToGradeChanges(): void {
    const gradeControls = [
      this.gradeForm.get('midterm'),
      this.gradeForm.get('final'),
      this.gradeForm.get('other')
    ];

    this.gradeCalculationSub = this.gradeForm.valueChanges
      .pipe(debounceTime(200)) // Chờ một chút trước khi tính toán
      .subscribe(() => {
        const midterm = gradeControls[0]?.value ?? 0;
        const final = gradeControls[1]?.value ?? 0;
        const other = gradeControls[2]?.value ?? 0;

        // Chỉ tính toán nếu tất cả các điểm thành phần đã được nhập
        if (gradeControls.every(control => control?.valid && control.value !== null)) {
          const total = (midterm * this.weights.midterm) + (final * this.weights.final) + (other * this.weights.other);
          // Làm tròn đến 2 chữ số thập phân và cập nhật vào form
          this.gradeForm.get('total')?.setValue(parseFloat(total.toFixed(2)), { emitEvent: false });
        }
      });
  }

  onSave(): void {
    if (this.gradeForm.invalid || this.isLoading) {
      return;
    }

    this.isLoading = true;
    // Lấy tất cả giá trị từ form, bao gồm cả trường 'total' bị vô hiệu hóa
    const payload: GradeUpdatePayload = this.gradeForm.getRawValue();

    this.teacherService.updateGrade(this.data.courseId, this.data.gradeData.studentId, payload)
      .subscribe({
        next: () => {
          this.showNotification('Grades updated successfully', 'success');
          this.isLoading = false;
          this.dialogRef.close(true);
        },
        error: (err) => {
          this.isLoading = false;
          this.showNotification(`Error updating grades: ${err.error?.message || 'Unknown error'}`, 'error');
        }
      });
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  private showNotification(message: string, panelClass: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: [panelClass]
    });
  }
}