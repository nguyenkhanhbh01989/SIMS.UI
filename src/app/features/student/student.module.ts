// Đường dẫn: src/app/features/student/student.module.ts

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { StudentRoutingModule } from './student-routing.module';

// Import các component đã tạo
import { MyEnrolledCoursesComponent } from './components/my-enrolled-courses/my-enrolled-courses.component';
import { MyGradesComponent } from './components/my-grades/my-grades.component';
import { MyAttendanceComponent } from './components/my-attendance/my-attendance.component';
import { DashboardComponent } from './dashboard/dashboard.component';

// Import các module của Angular Material
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MyScheduleComponent } from './components/my-schedule/my-schedule.component';
import { CalendarModule, DateAdapter } from 'angular-calendar'; 
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';

@NgModule({
  declarations: [
    MyEnrolledCoursesComponent,
    MyGradesComponent,
    MyAttendanceComponent,
    DashboardComponent,
    MyScheduleComponent
  ],
  imports: [
    CommonModule,
    StudentRoutingModule,

    // Các module của Angular Material
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatSnackBarModule,
    MatTooltipModule,
    CalendarModule.forRoot({
      provide: DateAdapter,
      useFactory: adapterFactory,
    }),
  ]
})
export class StudentModule { }