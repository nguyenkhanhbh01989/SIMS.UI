// Đường dẫn: src/app/core/guards/auth-child.guard.ts

import { inject } from '@angular/core';
import { CanActivateChildFn, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authChildGuard: CanActivateChildFn = (childRoute, state): boolean | UrlTree => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  // Nếu không được xác thực, tạo UrlTree để chuyển hướng
  return router.createUrlTree(['/login']);
};