// Đường dẫn: src/app/app.module.ts

import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';

// Các module chính của ứng dụng
import { AppRoutingModule } from './app-routing.module';
import { CoreModule } from './core/core.module';
import { MainLayoutModule } from './layout/main-layout/main-layout.module';

// Các interceptor
import { JwtInterceptor } from './core/interceptors/jwt.interceptor';
import { ErrorInterceptor } from './core/interceptors/error.interceptor';

// Cấu hình cho Social Login
import { SocialLoginModule, SocialAuthServiceConfig, GoogleLoginProvider } from '@abacritt/angularx-social-login';

// Component gốc
import { AppComponent } from './app.component';

@NgModule({
  declarations: [
    AppComponent // Component gốc của ứng dụng
  ],
  imports: [
    // Các module cốt lõi của Angular
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,

    // Module định tuyến chính
    AppRoutingModule,

    // CoreModule chứa các service singleton (chỉ import 1 lần)
    CoreModule,
    
    // MainLayoutModule chứa layout chính của ứng dụng
    MainLayoutModule,

    // Module cho chức năng đăng nhập mạng xã hội
    SocialLoginModule
  ],
  providers: [
    // Cung cấp cấu hình cho SocialAuthService
    {
      provide: 'SocialAuthServiceConfig',
      useValue: {
        autoLogin: false,
        providers: [
          {
            id: GoogleLoginProvider.PROVIDER_ID,
            provider: new GoogleLoginProvider(
              '1092810477863-3eam2md8nvqucm43q6c518o9efo6e298.apps.googleusercontent.com'
            )
          }
        ],
        onError: (err) => {
          console.error(err);
        }
      } as SocialAuthServiceConfig,
    },
    // Cung cấp các HTTP Interceptors
    { provide: HTTP_INTERCEPTORS, useClass: JwtInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: ErrorInterceptor, multi: true }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
