// Đường dẫn: src/app/features/admin/components/dialogs/attendance-create-dialog/attendance-create-dialog.component.ts

import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService, AttendancePayload, StudentInCourse } from '../../../services/admin.service';

// Dữ liệu được truyền vào dialog
export interface AttendanceCreateDialogData {
  courseId: number;
}

@Component({
  selector: 'app-attendance-create-dialog',
  standalone: false,
  templateUrl: './attendance-create-dialog.component.html',
  styleUrls: ['./attendance-create-dialog.component.scss']
})
export class AttendanceCreateDialogComponent implements OnInit {
  attendanceForm: FormGroup;
  students: StudentInCourse[] = [];
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private adminService: AdminService,
    private dialogRef: MatDialogRef<AttendanceCreateDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: AttendanceCreateDialogData,
    private snackBar: MatSnackBar
  ) {
    this.attendanceForm = this.fb.group({
      attendanceDate: [new Date(), Validators.required],
      attendances: this.fb.array([])
    });
  }

  ngOnInit(): void {
    this.loadStudents();
  }

  // Lấy FormArray 'attendances' từ form
  get attendanceControls(): FormArray {
    return this.attendanceForm.get('attendances') as FormArray;
  }

  // Tải danh sách sinh viên của lớp học
  loadStudents(): void {
    this.isLoading = true;
    this.adminService.getStudentsByCourse(this.data.courseId).subscribe({
      next: (students) => {
        this.students = students;
        // Tạo một FormGroup cho mỗi sinh viên trong FormArray
        students.forEach(student => {
          this.attendanceControls.push(this.fb.group({
            studentId: [student.studentId],
            isPresent: [true], // Mặc định là có mặt
            note: ['']
          }));
        });
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.showNotification('Error loading students', 'error');
        this.dialogRef.close();
      }
    });
  }

  onSave(): void {
    if (this.attendanceForm.invalid || this.isLoading) {
      return;
    }

    this.isLoading = true;
    const formValue = this.attendanceForm.value;
    const payload: AttendancePayload = {
      ...formValue,
      attendanceDate: new Date(formValue.attendanceDate).toISOString().split('T')[0]
    };

    this.adminService.createAttendanceSession(this.data.courseId, payload).subscribe({
      next: () => {
        this.showNotification('Attendance session created successfully', 'success');
        this.isLoading = false;
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.isLoading = false;
        this.showNotification(`Error creating session: ${err.error?.message || 'Unknown error'}`, 'error');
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