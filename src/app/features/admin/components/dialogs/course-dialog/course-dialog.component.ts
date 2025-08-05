// Đường dẫn: src/app/features/admin/components/dialogs/course-dialog/course-dialog.component.ts

import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService, CoursePayload, UserProfile, Course } from '../../../services/admin.service';
import { Observable, of } from 'rxjs';

// Dữ liệu được truyền vào dialog
export interface CourseDialogData {
  courseId?: number;
}

@Component({
  selector: 'app-course-dialog',
  standalone: false,
  templateUrl: './course-dialog.component.html',
  styleUrls: ['./course-dialog.component.scss']
})
export class CourseDialogComponent implements OnInit {
  courseForm: FormGroup;
  isEditMode: boolean;
  isLoading = false;
  dialogTitle: string;
  teachers$: Observable<UserProfile[]>;

  constructor(
    private fb: FormBuilder,
    private adminService: AdminService,
    private dialogRef: MatDialogRef<CourseDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: CourseDialogData,
    private snackBar: MatSnackBar
  ) {
    this.isEditMode = !!data?.courseId;
    this.dialogTitle = this.isEditMode ? 'Edit Course' : 'Add New Course';

    // Cập nhật form để bao gồm startDate và endDate
    this.courseForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      semester: ['', [Validators.required, Validators.maxLength(50)]],
      teacherId: [null, Validators.required],
      startDate: [null, Validators.required],
      endDate: [null, Validators.required]
    });

    this.teachers$ = of([]);
  }

  ngOnInit(): void {
    this.loadInitialData();
  }

  private loadInitialData(): void {
    this.isLoading = true;
    this.teachers$ = this.adminService.getUsers('Teacher');

    if (this.isEditMode && this.data.courseId) {
      this.adminService.getCourseById(this.data.courseId).subscribe({
        next: (course) => {
          // Điền dữ liệu của môn học vào form
          this.courseForm.patchValue({
            name: course.name,
            semester: course.semester,
            teacherId: course.teacherId,
            startDate: course.startDate ? new Date(course.startDate) : null,
            endDate: course.endDate ? new Date(course.endDate) : null
          });
          this.isLoading = false;
        },
        error: (err) => {
          this.showNotification('Error loading course data', 'error');
          this.isLoading = false;
          this.dialogRef.close();
        }
      });
    } else {
      this.isLoading = false;
    }
  }

  onSave(): void {
    if (this.courseForm.invalid || this.isLoading) {
      return;
    }

    this.isLoading = true;
    const formValue = this.courseForm.value;
    
    // Định dạng lại ngày tháng trước khi gửi đi
    const payload: CoursePayload = {
      ...formValue,
      startDate: new Date(formValue.startDate).toISOString().split('T')[0],
      endDate: new Date(formValue.endDate).toISOString().split('T')[0]
    };

    let operation: Observable<any>;

    if (this.isEditMode && this.data.courseId) {
      operation = this.adminService.updateCourse(this.data.courseId, payload);
    } else {
      operation = this.adminService.addCourse(payload);
    }

    operation.subscribe({
      next: () => {
        this.showNotification(`Course ${this.isEditMode ? 'updated' : 'created'} successfully`, 'success');
        this.isLoading = false;
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.isLoading = false;
        this.showNotification(`Error: ${err.error?.message || 'Could not save course'}`, 'error');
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