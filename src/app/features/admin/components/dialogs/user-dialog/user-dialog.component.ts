// Đường dẫn: src/app/features/admin/components/dialogs/user-dialog/user-dialog.component.ts

import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService, NewUserPayload, UpdateUserProfilePayload } from '../../../services/admin.service';
import { Observable } from 'rxjs';

// Dữ liệu được truyền vào dialog
export interface UserDialogData {
  userId?: string;
}

@Component({
  selector: 'app-user-dialog',
  standalone: false,
  templateUrl: './user-dialog.component.html',
  styleUrls: ['./user-dialog.component.scss']
})
export class UserDialogComponent implements OnInit {
  userForm: FormGroup;
  isEditMode: boolean;
  isLoading = false;
  dialogTitle: string;

  constructor(
    private fb: FormBuilder,
    private adminService: AdminService,
    private dialogRef: MatDialogRef<UserDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: UserDialogData,
    private snackBar: MatSnackBar
  ) {
    this.isEditMode = !!data?.userId;
    this.dialogTitle = this.isEditMode ? 'Edit User Profile' : 'Add New User';

    // Khởi tạo form trống ban đầu
    this.userForm = this.fb.group({});
  }

  ngOnInit(): void {
    if (this.isEditMode) {
      this.buildEditForm();
      this.loadUserData();
    } else {
      this.buildCreateForm();
    }
  }

  // Xây dựng form cho chế độ "Tạo mới"
  private buildCreateForm(): void {
    this.userForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      role: [null, Validators.required]
    });
  }

  // Xây dựng form cho chế độ "Cập nhật"
  private buildEditForm(): void {
    this.userForm = this.fb.group({
      fullName: ['', Validators.required],
      gender: [null, Validators.required],
      phoneNumber: ['', Validators.required],
      dateOfBirth: [null, Validators.required],
      department: [''] // Department có thể không bắt buộc
    });
  }

  // Tải dữ liệu người dùng khi ở chế độ "Cập nhật"
  private loadUserData(): void {
    if (!this.data?.userId) return;

    this.isLoading = true;
    this.adminService.getUserById(this.data.userId).subscribe({
      next: (user) => {
        this.userForm.patchValue({
          fullName: user.fullName,
          gender: user.gender,
          phoneNumber: user.phoneNumber,
          // Chuyển đổi chuỗi ngày tháng sang đối tượng Date để DatePicker hoạt động
          dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth) : null,
          department: user.department
        });
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.showNotification('Error loading user data', 'error');
        this.dialogRef.close();
      }
    });
  }

  // Xử lý khi nhấn nút lưu
  onSave(): void {
    if (this.userForm.invalid || this.isLoading) {
      return;
    }

    this.isLoading = true;
    let operation: Observable<any>;

    if (this.isEditMode && this.data?.userId) {
      const formValue = this.userForm.value;
      // Chuyển đổi lại Date object sang chuỗi 'YYYY-MM-DD' trước khi gửi
      const payload: UpdateUserProfilePayload = {
        ...formValue,
        dateOfBirth: new Date(formValue.dateOfBirth).toISOString().split('T')[0]
      };
      operation = this.adminService.updateUserProfile(this.data.userId, payload);
    } else {
      const payload: NewUserPayload = this.userForm.value;
      operation = this.adminService.addUser(payload);
    }

    operation.subscribe({
      next: () => {
        this.showNotification(`User ${this.isEditMode ? 'profile updated' : 'created'} successfully`, 'success');
        this.isLoading = false;
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.isLoading = false;
        this.showNotification(`Error: ${err.error?.message || 'Could not save user'}`, 'error');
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