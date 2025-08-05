// Đường dẫn: src/app/features/student/student-routing.module.ts

import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MyEnrolledCoursesComponent } from './components/my-enrolled-courses/my-enrolled-courses.component';
import { MyGradesComponent } from './components/my-grades/my-grades.component';
import { MyAttendanceComponent } from './components/my-attendance/my-attendance.component';
import { MyScheduleComponent } from './components/my-schedule/my-schedule.component';
import { DashboardComponent } from './dashboard/dashboard.component';

const routes: Routes = [
  // Route mặc định của student module - chuyển đến dashboard
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  // Route cho dashboard
  { path: 'dashboard', component: DashboardComponent },
  // Route cho trang danh sách môn học đã đăng ký
  { path: 'my-courses', component: MyEnrolledCoursesComponent },
  // Route để xem điểm của một môn học
  { path: 'courses/:id/grades', component: MyGradesComponent },
  // Route để xem thời khóa biểu 
  { path: 'schedule', component: MyScheduleComponent },
  // Route để xem lịch sử điểm danh của một môn học
  { path: 'courses/:id/attendance', component: MyAttendanceComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class StudentRoutingModule { }