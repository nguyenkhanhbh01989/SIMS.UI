// Đường dẫn: src/app/app-routing.module.ts

import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { authChildGuard } from './core/guards/auth-child.guard';

const routes: Routes = [
  // Route cho các trang không cần layout (chỉ có login)
  {
    path: 'login',
    loadChildren: () => import('./features/login/login.module').then(m => m.LoginModule)
  },

  // Route cha cho TẤT CẢ các trang cần layout và xác thực
  {
    path: '', // <-- Đặt route cha này ở đường dẫn gốc
    component: MainLayoutComponent,
    canActivate: [authGuard],
    canActivateChild: [authChildGuard],
    children: [
      // Chuyển hướng mặc định KHI ĐÃ ĐĂNG NHẬP
      // AuthService sẽ xử lý việc chuyển đến đúng vai trò,
      // dòng này xử lý trường hợp người dùng vào thẳng trang gốc.
      { path: '', redirectTo: 'admin', pathMatch: 'full' }, 
      
      {
        path: 'admin',
        loadChildren: () => import('./features/admin/admin.module').then(m => m.AdminModule),
        canActivate: [roleGuard],
        data: { expectedRole: 'Admin' }
      },
      {
        path: 'teacher',
        loadChildren: () => import('./features/teacher/teacher.module').then(m => m.TeacherModule),
        canActivate: [roleGuard],
        data: { expectedRole: 'Teacher' }
      },
      {
        path: 'student',
        loadChildren: () => import('./features/student/student.module').then(m => m.StudentModule),
        canActivate: [roleGuard],
        data: { expectedRole: 'Student' }
      },
      {
        path: 'profile/edit',
        loadChildren: () => import('./features/profile-edit/profile-edit.module').then(m => m.ProfileEditModule)
      }
    ]
  },

  // Wildcard route phải ở cuối cùng. Nếu không khớp gì cả, về login.
  { path: '**', redirectTo: 'login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }