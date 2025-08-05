// Đường dẫn: src/app/features/admin/components/dialogs/enrollment-dialog/enrollment-dialog.component.ts

import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService, UserProfile, Course, EnrollmentPayload } from '../../../services/admin.service';
import { Observable, forkJoin, of } from 'rxjs';

@Component({
  selector: 'app-enrollment-dialog',
  standalone: false,
  templateUrl: './enrollment-dialog.component.html',
  styleUrls: ['./enrollment-dialog.component.scss']
})
export class EnrollmentDialogComponent implements OnInit {
  enrollmentForm: FormGroup;
  isLoading = false; // Biến để kiểm soát trạng thái tải

  // Sử dụng Observable để làm việc với async pipe
  students$: Observable<UserProfile[]>;
  courses$: Observable<Course[]>;

  constructor(
    private fb: FormBuilder,
    private adminService: AdminService,
    private dialogRef: MatDialogRef<EnrollmentDialogComponent>,
    private snackBar: MatSnackBar
  ) {
    this.enrollmentForm = this.fb.group({
      studentId: [null, Validators.required],
      courseId: [null, Validators.required]
    });

    // Khởi tạo các observable rỗng ban đầu
    this.students$ = of([]);
    this.courses$ = of([]);
  }

  ngOnInit(): void {
    this.loadInitialData();
  }

  // Tải đồng thời danh sách sinh viên và môn học
  private loadInitialData(): void {
    this.isLoading = true;
    // Sử dụng forkJoin để thực hiện nhiều lời gọi API song song
    forkJoin({
      students: this.adminService.getUsers('Student'), // Chỉ lấy user có vai trò là Student
      courses: this.adminService.getCourses()
    }).subscribe({
      next: ({ students, courses }) => {
        this.students$ = of(students);
        this.courses$ = of(courses);
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.showNotification('Error loading data for form', 'error');
        this.dialogRef.close(); // Đóng dialog nếu không tải được dữ liệu
      }
    });
  }

  onSave(): void {
    if (this.enrollmentForm.invalid || this.isLoading) {
      return;
    }

    this.isLoading = true;
    // Đảm bảo các giá trị là number
    const payload: EnrollmentPayload = {
      studentId: +this.enrollmentForm.value.studentId,
      courseId: +this.enrollmentForm.value.courseId
    };

    this.adminService.addEnrollment(payload).subscribe({
      next: () => {
        this.showNotification('Enrollment created successfully', 'success');
        this.isLoading = false;
        this.dialogRef.close(true); // Đóng dialog và báo thành công
      },
      error: (err) => {
        this.isLoading = false;
        const errorMessage = err.error?.message || 'Could not create enrollment. The student may already be enrolled.';
        this.showNotification(`Error: ${errorMessage}`, 'error');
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