// Đường dẫn: src/app/shared/shared.module.ts

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

// Import các module của Angular Material mà bạn muốn dùng chung
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { SpinnerComponent } from './components/spinner/spinner.component';
import { TruncatePipe } from './pipes/truncate.pipe';
import { HighlightDirective } from './directives/highlight.directive';
import { ConfirmDialogComponent } from './components/confirm-dialog/confirm-dialog.component';


@NgModule({
  declarations: [
    // Khai báo các component, directive, pipe để có thể sử dụng trong các module khác
    SpinnerComponent,
    TruncatePipe,
    HighlightDirective,
    ConfirmDialogComponent
  ],
  imports: [
    CommonModule,
    // Import các module Material
    MatButtonModule,
    MatIconModule,
    MatToolbarModule,
    MatProgressSpinnerModule
  ],
  exports: [
    // Export các component, directive, pipe và cả các module Material để module nào import SharedModule cũng có thể dùng được
    SpinnerComponent,
    TruncatePipe,
    HighlightDirective,
    MatButtonModule,
    MatIconModule,
    MatToolbarModule,
    MatProgressSpinnerModule
  ]
})
export class SharedModule { }