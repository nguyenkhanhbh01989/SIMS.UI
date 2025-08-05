// Đường dẫn: src/app/features/admin/components/dialogs/grade-edit-dialog/grade-edit-dialog.component.ts

import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService, GradeUpdatePayload, StudentGrade } from '../../../services/admin.service';

// Dữ liệu được truyền vào dialog
export interface GradeEditDialogData {
  courseId: number;
  gradeData: StudentGrade;
}

@Component({
  selector: 'app-grade-edit-dialog',
  standalone: false,
  templateUrl: './grade-edit-dialog.component.html',
  styleUrls: ['./grade-edit-dialog.component.scss']
})
export class GradeEditDialogComponent implements OnInit {
  gradeForm: FormGroup;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private adminService: AdminService,
    private dialogRef: MatDialogRef<GradeEditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: GradeEditDialogData,
    private snackBar: MatSnackBar
  ) {
    // Khởi tạo form với các validator
    this.gradeForm = this.fb.group({
      midterm: [null, [Validators.min(0), Validators.max(100)]],
      final: [null, [Validators.min(0), Validators.max(100)]],
      other: [null, [Validators.min(0), Validators.max(100)]],
      total: [null, [Validators.min(0), Validators.max(100)]]
    });
  }

  ngOnInit(): void {
    // Điền dữ liệu điểm hiện tại vào form
    if (this.data.gradeData) {
      this.gradeForm.patchValue(this.data.gradeData);
    }
  }

  onSave(): void {
    if (this.gradeForm.invalid || this.isLoading) {
      return;
    }

    this.isLoading = true;
    const payload: GradeUpdatePayload = this.gradeForm.value;

    this.adminService.updateGrade(this.data.courseId, this.data.gradeData.studentId, payload)
      .subscribe({
        next: () => {
          this.showNotification('Grades updated successfully', 'success');
          this.isLoading = false;
          this.dialogRef.close(true); // Đóng và báo thành công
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