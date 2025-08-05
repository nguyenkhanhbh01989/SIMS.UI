// Đường dẫn: src/app/core/interceptors/jwt.interceptor.ts

import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Lấy token từ AuthService
    const token = this.authService.getToken();
    const isLoggedIn = this.authService.isAuthenticated();
    // **Sửa nhỏ:** Nên dùng URL từ service thay vì hardcode ở đây để nhất quán
    const isApiUrl = request.url.startsWith('https://localhost:7212/api'); 

    if (isLoggedIn && isApiUrl) {
      // Clone request và thêm header Authorization
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }

    return next.handle(request);
  }
}

// XÓA TOÀN BỘ PHẦN NÀY
/*
export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req);
};
*/