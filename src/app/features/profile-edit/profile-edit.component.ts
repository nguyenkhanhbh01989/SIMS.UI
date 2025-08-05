// Đường dẫn: src/app/features/profile-edit/profile-edit.component.ts

import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService, User } from '../../core/services/auth.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-profile-edit',
  standalone: false,
  templateUrl: './profile-edit.component.html',
  styleUrls: ['./profile-edit.component.scss']
})
export class ProfileEditComponent implements OnInit {
  profileForm: FormGroup;
  isLoading = false;
  private apiUrl = 'https://localhost:7212/api'; // URL cơ sở của backend

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {
    // **CẬP NHẬT:** Thêm trường 'department' vào form
    this.profileForm = this.fb.group({
      fullName: ['', Validators.required],
      gender: [null, Validators.required], // Sử dụng null làm giá trị mặc định
      phoneNumber: ['', Validators.required],
      dateOfBirth: [null, Validators.required],
      department: [''] // Department có thể không bắt buộc
    });
  }

  ngOnInit(): void {
    // Chuyển hướng nếu người dùng chưa đăng nhập
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
    }
  }

  onSubmit(): void {
    if (this.profileForm.invalid || this.isLoading) {
      return;
    }

    this.isLoading = true;
    const formValue = this.profileForm.value;

    // **CẬP NHẬT:** Định dạng lại dữ liệu trước khi gửi
    const payload = {
      ...formValue,
      // Chuyển đổi Date object sang chuỗi 'YYYY-MM-DD'
      dateOfBirth: new Date(formValue.dateOfBirth).toISOString().split('T')[0]
    };

    this.http.put(`${this.apiUrl}/Users/profile`, payload)
      .subscribe({
        next: () => {
          this.showNotification('Profile updated successfully!', 'success');
          
          // **CẬP NHẬT:** Cập nhật lại thông tin user và chuyển hướng đúng cách
          const currentUser = this.authService.currentUserValue;
          if (currentUser) {
            // Tạo đối tượng user mới với thông tin đã cập nhật
            const updatedUser: User = {
              ...currentUser,
              fullName: payload.fullName
            };
            // Lưu lại user mới vào localStorage
            this.authService.saveUser(updatedUser);
            // Gọi phương thức chuyển hướng của AuthService
            this.authService.redirectToDashboard(updatedUser.role);
          } else {
            // Trường hợp hiếm gặp, chuyển về login
            this.router.navigate(['/login']);
          }
        },
        error: (err) => {
          this.isLoading = false;
          this.showNotification(`Profile update failed: ${err.error?.message || 'Unknown error'}`, 'error');
        }
      });
  }

  goBack(): void {
    // Navigate back to the previous page or dashboard
    const currentUser = this.authService.currentUserValue;
    if (currentUser) {
      this.authService.redirectToDashboard(currentUser.role);
    } else {
      this.router.navigate(['/login']);
    }
  }

  private showNotification(message: string, panelClass: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: [panelClass]
    });
  }
}