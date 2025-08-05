// Đường dẫn: src/app/features/teacher/teacher-routing.module.ts

import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MyCoursesComponent } from './components/my-courses/my-courses.component';
import { CourseDetailComponent } from './components/course-detail/course-detail.component';
import { StudentListComponent } from './components/student-list/student-list.component';
import { GradeManagementComponent } from './components/grade-management/grade-management.component';
import { AttendanceManagementComponent } from './components/attendance-management/attendance-management.component';
import { MyScheduleComponent } from './components/my-schedule/my-schedule.component';

const routes: Routes = [
  // Route mặc định của teacher module
  { path: '', redirectTo: 'my-courses', pathMatch: 'full' },
  // Route cho trang danh sách môn học
  { path: 'my-courses', component: MyCoursesComponent },
  //rou xem thời khóa biểu 
  { path: 'schedule', component: MyScheduleComponent }, 
  // Route cho trang chi tiết môn học, chứa các route con là các tab
  {
    path: 'courses/:id',
    component: CourseDetailComponent,
    children: [
      { path: '', redirectTo: 'students', pathMatch: 'full' },
      { path: 'students', component: StudentListComponent },
      { path: 'grades', component: GradeManagementComponent },
      { path: 'attendance', component: AttendanceManagementComponent }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TeacherRoutingModule { }