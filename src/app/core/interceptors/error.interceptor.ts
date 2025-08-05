// Đường dẫn: src/app/core/interceptors/error.interceptor.ts

import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        // Nếu lỗi là 401 hoặc 403, tự động đăng xuất
        if ([401, 403].includes(error.status)) {
          this.authService.logout();
        }

        // Trả về lỗi để các service khác có thể xử lý tiếp nếu cần
        return throwError(() => error);
      })
    );
  }
}

