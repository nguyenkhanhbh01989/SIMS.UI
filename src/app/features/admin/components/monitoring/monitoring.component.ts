// Đường dẫn: src/app/features/admin/components/monitoring/monitoring.component.ts

import { Component, OnInit } from '@angular/core';
import { AdminService, Course } from '../../services/admin.service';
import { Observable, of } from 'rxjs';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'app-monitoring',
  standalone: false,
  templateUrl: './monitoring.component.html',
  styleUrls: ['./monitoring.component.scss']
})
export class MonitoringComponent implements OnInit {
  courses$: Observable<Course[]>;
  selectedCourseId = new FormControl<number | null>(null);

  constructor(private adminService: AdminService) {
    this.courses$ = of([]);
  }

  ngOnInit(): void {
    this.courses$ = this.adminService.getCourses();
  }
}