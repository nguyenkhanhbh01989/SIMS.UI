import { NgModule, Optional, SkipSelf } from '@angular/core';
import { CommonModule } from '@angular/common';

@NgModule({
  declarations: [],
  imports: [
    CommonModule
  ],
  // **XÓA TOÀN BỘ MẢNG 'providers' KHỎI ĐÂY**
  // Việc cung cấp Interceptor đã được thực hiện trong AppModule.
  providers: [] 
})
export class CoreModule {
  // Hàm khởi tạo này đảm bảo CoreModule chỉ được import một lần duy nhất trong AppModule
  constructor(@Optional() @SkipSelf() parentModule: CoreModule) {
    if (parentModule) {
      throw new Error('CoreModule is already loaded. Import it in the AppModule only.');
    }
  }
}