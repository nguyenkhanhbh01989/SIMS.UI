// Đường dẫn: src/app/features/admin/components/dialogs/schedule-dialog/schedule-dialog.component.ts

import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService, Course, ScheduleCreatePayload, ScheduleUpdatePayload } from '../../../services/admin.service';
import { Observable, of } from 'rxjs';

// Dữ liệu được truyền vào dialog
export interface ScheduleDialogData {
  scheduleId?: number;
  courseId?: number;
}

@Component({
  selector: 'app-schedule-dialog',
  standalone: false,
  templateUrl: './schedule-dialog.component.html',
  styleUrls: ['./schedule-dialog.component.scss']
})
export class ScheduleDialogComponent implements OnInit {
  scheduleForm: FormGroup;
  isEditMode: boolean;
  isLoading = false;
  dialogTitle: string;
  courses$: Observable<Course[]>;

  // **THAY ĐỔI:** Danh sách các ca học cố định
  timeSlots = [
    { slotNumber: 1, viewValue: 'Ca 1 (7:15 - 9:15)' },
    { slotNumber: 2, viewValue: 'Ca 2 (9:25 - 11:25)' },
    { slotNumber: 3, viewValue: 'Ca 3 (12:00 - 14:00)' },
    { slotNumber: 4, viewValue: 'Ca 4 (14:10 - 16:10)' },
    { slotNumber: 5, viewValue: 'Ca 5 (16:20 - 18:20)' },
    { slotNumber: 6, viewValue: 'Ca 6 (18:30 - 20:30)' },
    { slotNumber: 7, viewValue: 'Ca 7 (20:30 - 22:30)' }
  ];

  daysOfWeek = [
    { value: 1, viewValue: 'Monday' },
    { value: 2, viewValue: 'Tuesday' },
    { value: 3, viewValue: 'Wednesday' },
    { value: 4, viewValue: 'Thursday' },
    { value: 5, viewValue: 'Friday' },
    { value: 6, viewValue: 'Saturday' },
    { value: 0, viewValue: 'Sunday' }
  ];

  constructor(
    private fb: FormBuilder,
    private adminService: AdminService,
    private dialogRef: MatDialogRef<ScheduleDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ScheduleDialogData,
    private snackBar: MatSnackBar
  ) {
    this.isEditMode = !!data?.scheduleId;
    this.dialogTitle = this.isEditMode ? 'Edit Schedule' : 'Add New Schedule';

    // **THAY ĐỔI:** Cập nhật lại form
    this.scheduleForm = this.fb.group({
      courseId: [null, Validators.required],
      dayOfWeek: [null, Validators.required],
      slotNumber: [null, Validators.required], // <-- Thay thế startTime/endTime
      location: ['', [Validators.required, Validators.maxLength(100)]]
    });

    this.courses$ = of([]);
  }

  ngOnInit(): void {
    this.loadInitialData();
  }

  private loadInitialData(): void {
    this.isLoading = true;
    this.courses$ = this.adminService.getCourses();

    if (this.isEditMode && this.data.scheduleId) {
      this.scheduleForm.get('courseId')?.disable();
      // Trong thực tế, bạn sẽ gọi API GET /api/schedules/{id} để lấy dayOfWeek, slotNumber, location
      // và patchValue vào form ở đây.
      // Tạm thời, chúng ta chỉ điền courseId.
      this.scheduleForm.patchValue({
        courseId: this.data.courseId
      });
      this.isLoading = false;
    } else {
      this.isLoading = false;
    }
  }

  onSave(): void {
    if (this.scheduleForm.invalid || this.isLoading) {
      return;
    }

    this.isLoading = true;
    const formValue = this.scheduleForm.getRawValue();
    let operation: Observable<any>;

    if (this.isEditMode && this.data.scheduleId) {
      // **THAY ĐỔI:** Tạo payload cập nhật mới
      const payload: ScheduleUpdatePayload = {
        dayOfWeek: formValue.dayOfWeek,
        slotNumber: formValue.slotNumber,
        location: formValue.location
      };
      operation = this.adminService.updateSchedule(this.data.scheduleId, payload);
    } else {
      // **THAY ĐỔI:** Tạo payload tạo mới
      const payload: ScheduleCreatePayload = formValue;
      operation = this.adminService.addSchedule(payload);
    }

    operation.subscribe({
      next: () => {
        this.showNotification(`Schedule ${this.isEditMode ? 'updated' : 'created'} successfully`, 'success');
        this.isLoading = false;
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.isLoading = false;
        const errorMessage = err.error?.message || 'Could not save schedule.';
        this.showNotification(`Error: ${errorMessage}`, 'error');
      }
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  private showNotification(message: string, panelClass: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 4000,
      panelClass: [panelClass]
    });
  }
}