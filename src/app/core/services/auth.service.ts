// Đường dẫn: src/app/core/services/auth.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { jwtDecode } from 'jwt-decode';

// Định nghĩa cấu trúc cho thông tin người dùng
export interface User {
  id: string;
  email: string;
  fullName: string | null;
  role: string;
}

// Định nghĩa cấu trúc cho phản hồi từ API login để khớp với backend
interface AuthResponse {
  jwtToken: string; // <-- Sửa lại để khớp với backend
  user: User;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'https://localhost:7212/api';

  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser$: Observable<User | null>;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.currentUserSubject = new BehaviorSubject<User | null>(this.getUser());
    this.currentUser$ = this.currentUserSubject.asObservable();
  }

  public get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  public loginWithGoogleToken(idToken: string): void {
    const body = { googleIdToken: idToken };

    this.http.post<AuthResponse>(`${this.apiUrl}/Auth/login`, body)
      .pipe(
        tap(response => {
          // **SỬA LẠI Ở ĐÂY**
          this.saveToken(response.jwtToken); // Sử dụng đúng thuộc tính từ AuthResponse
          this.saveUser(response.user);
          this.currentUserSubject.next(response.user);

          if (!response.user.fullName) {
            // **SỬA LẠI Ở ĐÂY**
            this.router.navigate(['/profile/edit']); // Bỏ tiền tố /app
          } else {
            this.redirectToDashboard(response.user.role);
          }
        }),
        catchError(error => {
          console.error('Backend Login Failed', error);
          return of(null);
        })
      ).subscribe();
  }

  logout(): void {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('current_user');
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  saveToken(token: string): void {
    localStorage.setItem('jwt_token', token);
  }

  getToken(): string | null {
    return localStorage.getItem('jwt_token');
  }

  saveUser(user: User): void {
    localStorage.setItem('current_user', JSON.stringify(user));
  }

  getUser(): User | null {
    const userJson = localStorage.getItem('current_user');
    return userJson ? JSON.parse(userJson) : null;
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }
    try {
      const decoded: any = jwtDecode(token);
      const isExpired = Date.now() >= decoded.exp * 1000;
      if (isExpired) {
        this.logout();
        return false;
      }
      return true;
    } catch (error) {
      console.error("Invalid token found in storage.", error);
      this.logout();
      return false;
    }
  }

  getUserRole(): string | null {
    return this.currentUserValue?.role ?? null;
  }

  public redirectToDashboard(role: string): void {

    switch (role) {
      case 'Admin':
        this.router.navigate(['/admin']); // Bỏ tiền tố /app
        break;
      case 'Teacher':
        this.router.navigate(['/teacher']); // Bỏ tiền tố /app
        break;
      case 'Student':
        this.router.navigate(['/student']); // Bỏ tiền tố /app
        break;
      default:
        this.router.navigate(['/login']);
        break;
    }
  }
}