// Đường dẫn: src/app/features/teacher/components/dialogs/attendance-dialog/attendance-dialog.component.ts

import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TeacherService, AttendancePayload, StudentInCourse } from '../../../services/teacher.service';

// Dữ liệu được truyền vào dialog
export interface AttendanceDialogData {
  courseId: number;
}

@Component({
  selector: 'app-attendance-dialog',
  standalone: false,
  templateUrl: './attendance-dialog.component.html',
  styleUrls: ['./attendance-dialog.component.scss']
})
export class AttendanceDialogComponent implements OnInit {
  attendanceForm: FormGroup;
  students: StudentInCourse[] = [];
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private teacherService: TeacherService,
    private dialogRef: MatDialogRef<AttendanceDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: AttendanceDialogData,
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
    this.teacherService.getStudentsByCourse(this.data.courseId).subscribe({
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

  // Helper methods for statistics
  getPresentCount(): number {
    return this.attendanceControls.controls.filter(control => 
      control.get('isPresent')?.value === true
    ).length;
  }

  getAbsentCount(): number {
    return this.attendanceControls.controls.filter(control => 
      control.get('isPresent')?.value === false
    ).length;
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

    this.teacherService.createAttendanceSession(this.data.courseId, payload).subscribe({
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