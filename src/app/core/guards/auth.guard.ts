// Đường dẫn: src/app/core/guards/auth.guard.ts

import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Observable, of } from 'rxjs';
import { map, take } from 'rxjs/operators';

export const authGuard: CanActivateFn = (route, state): boolean | UrlTree => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Thay vì chỉ kiểm tra một lần, chúng ta sẽ dựa vào trạng thái hiện tại
  if (authService.isAuthenticated()) {
    return true;
  }

  // Nếu không, tạo một UrlTree để chuyển hướng một cách an toàn
  return router.createUrlTree(['/login']);
};