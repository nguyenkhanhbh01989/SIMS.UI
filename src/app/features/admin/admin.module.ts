import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

import { AdminRoutingModule } from './admin-routing.module';

// Import các component đã tạo
import { UserManagementComponent } from './components/user-management/user-management.component';
import { CourseManagementComponent } from './components/course-management/course-management.component';
import { EnrollmentManagementComponent } from './components/enrollment-management/enrollment-management.component';
import { UserDialogComponent } from './components/dialogs/user-dialog/user-dialog.component';
import { CourseDialogComponent } from './components/dialogs/course-dialog/course-dialog.component';
import { EnrollmentDialogComponent } from './components/dialogs/enrollment-dialog/enrollment-dialog.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { MonitoringComponent } from './components/monitoring/monitoring.component';
import { GradeMonitorComponent } from './components/grade-monitor/grade-monitor.component';
import { AttendanceMonitorComponent } from './components/attendance-monitor/attendance-monitor.component';
import { GradeEditDialogComponent } from './components/dialogs/grade-edit-dialog/grade-edit-dialog.component';
import { AttendanceCreateDialogComponent } from './components/dialogs/attendance-create-dialog/attendance-create-dialog.component';
import { ScheduleManagementComponent } from './components/schedule-management/schedule-management.component';
import { ScheduleDialogComponent } from './components/dialogs/schedule-dialog/schedule-dialog.component';

// Import các module của Angular Material
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';                 // <-- THÊM MODULE CÒN THIẾU
import { MatAutocompleteModule } from '@angular/material/autocomplete';   // <-- THÊM MODULE CÒN THIẾU
import { MatCardModule } from '@angular/material/card';                     // <-- THÊM MODULE CÒN THIẾU

@NgModule({
  declarations: [
    UserManagementComponent,
    CourseManagementComponent,
    EnrollmentManagementComponent,
    UserDialogComponent,
    CourseDialogComponent,
    EnrollmentDialogComponent,
    DashboardComponent,
    MonitoringComponent,
    GradeMonitorComponent,
    AttendanceMonitorComponent,
    GradeEditDialogComponent,
    AttendanceCreateDialogComponent,
    ScheduleManagementComponent,
    ScheduleDialogComponent
  ],
  imports: [
    CommonModule,
    AdminRoutingModule,
    ReactiveFormsModule,

    // Các module của Angular Material
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDialogModule,
    MatSnackBarModule,
    MatSelectModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatTabsModule,
    MatCheckboxModule,
    MatChipsModule,
    MatAutocompleteModule,
    MatCardModule
  ]
})
export class AdminModule { }