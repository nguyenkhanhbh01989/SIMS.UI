// Đường dẫn: src/app/features/admin/admin-routing.module.ts

import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UserManagementComponent } from './components/user-management/user-management.component';
import { CourseManagementComponent } from './components/course-management/course-management.component';
import { EnrollmentManagementComponent } from './components/enrollment-management/enrollment-management.component';
import { MonitoringComponent } from './components/monitoring/monitoring.component'; 
import { ScheduleManagementComponent } from './components/schedule-management/schedule-management.component';

const routes: Routes = [
  { path: '', redirectTo: 'users', pathMatch: 'full' },
  { path: 'users', component: UserManagementComponent },
  { path: 'courses', component: CourseManagementComponent },
  { path: 'enrollments', component: EnrollmentManagementComponent },
  { path: 'monitoring', component: MonitoringComponent },
  { path: 'schedules', component: ScheduleManagementComponent } 
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }