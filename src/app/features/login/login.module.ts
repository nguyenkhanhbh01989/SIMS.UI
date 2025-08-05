// Đường dẫn: src/app/features/login/login.module.ts

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LoginRoutingModule } from './login-routing.module';
// KHÔNG CẦN import LoginComponent ở đây nữa

// KHÔNG CẦN import các module Material hay SocialLoginModule ở đây nữa

@NgModule({
  declarations: [
    // LoginComponent // <-- XÓA DÒNG NÀY
  ],
  imports: [
    CommonModule,
    LoginRoutingModule
    // Xóa các module khác khỏi đây
  ]
})
export class LoginModule { }