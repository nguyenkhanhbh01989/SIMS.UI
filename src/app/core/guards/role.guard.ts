// Đường dẫn: src/app/core/guards/role.guard.ts

import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route, state): boolean | UrlTree => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const expectedRole = route.data['expectedRole'];
  if (!expectedRole) {
    // Nếu route không định nghĩa vai trò mong đợi, coi như có lỗi cấu hình, không cho vào.
    console.error('RoleGuard: Missing expectedRole in route data', route);
    return router.createUrlTree(['/']); // Chuyển về trang gốc (sẽ được xử lý tiếp)
  }

  const userRole = authService.getUserRole();

  // Nếu vai trò khớp, cho phép truy cập
  if (userRole === expectedRole) {
    return true;
  }

  // **LOGIC CHUYỂN HƯỚNG AN TOÀN**
  // Nếu vai trò không khớp, luôn chuyển hướng người dùng về trang dashboard mặc định của họ.
  // KHÔNG BAO GIỜ chuyển hướng đến '/login' từ đây.
  
  console.warn(`RoleGuard: Access Denied. Expected ${expectedRole}, but got ${userRole}. Redirecting to user's dashboard.`);

  const userDashboardPath = userRole ? `/app/${userRole.toLowerCase()}` : '/login';
  
  // Nếu người dùng đang cố gắng truy cập vào chính trang dashboard của họ nhưng bị lỗi,
  // để tránh vòng lặp vô hạn, chúng ta có thể chuyển họ về trang gốc.
  if (state.url === userDashboardPath) {
    console.error('RoleGuard: Infinite loop detected. Redirecting to home.');
    return router.createUrlTree(['/']);
  }

  return router.createUrlTree([userDashboardPath]);
};