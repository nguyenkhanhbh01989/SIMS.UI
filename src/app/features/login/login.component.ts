// Đường dẫn: src/app/features/login/login.component.ts

import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { SocialAuthService, SocialUser, GoogleSigninButtonModule } from '@abacritt/angularx-social-login';
import { AuthService } from '../../core/services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    GoogleSigninButtonModule
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit, OnDestroy {
  private authSubscription: Subscription | undefined;

  constructor(
    private socialAuthService: SocialAuthService,
    private appAuthService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (this.appAuthService.isAuthenticated()) {
      console.log('User is already authenticated, redirecting from login page...');
      const role = this.appAuthService.getUserRole();
      if (role) {
        // **SỬA LẠI Ở ĐÂY**
        this.router.navigate([`/${role.toLowerCase()}`]); // Bỏ tiền tố /app
      } else {
        // Nếu có token nhưng không có vai trò, vẫn nên đăng xuất để tránh bị kẹt
        this.appAuthService.logout();
      }
      return;
    }

    this.authSubscription = this.socialAuthService.authState.subscribe((user: SocialUser) => {
      if (user && user.idToken) {
        if (this.authSubscription) {
          this.authSubscription.unsubscribe();
        }
        console.log('Google Sign-In successful, sending token to backend...');
        this.appAuthService.loginWithGoogleToken(user.idToken);
      }
    });
  }

  ngOnDestroy(): void {
    if (this.authSubscription) {
      this.authSubscription.unsubscribe();
    }
  }
}