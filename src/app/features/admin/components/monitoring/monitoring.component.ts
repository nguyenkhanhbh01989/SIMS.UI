// Đường dẫn: src/app/features/admin/components/monitoring/monitoring.component.ts

import { Component, OnInit } from '@angular/core';
import { AdminService, Course } from '../../services/admin.service';
import { Observable, of } from 'rxjs';
import { FormControl } from '@angular/forms';
import { startWith, map } from 'rxjs/operators';

@Component({
  selector: 'app-monitoring',
  standalone: false,
  templateUrl: './monitoring.component.html',
  styleUrls: ['./monitoring.component.scss']
})
export class MonitoringComponent implements OnInit {
  allCourses: Course[] = [];
  filteredCourses$: Observable<Course[]>;
  
  // Khai báo kiểu dữ liệu cho FormControl một cách rõ ràng
  courseSelectorForm = new FormControl<string | Course>('');
  
  // selectedCourse$ sẽ được suy ra từ giá trị của form
  selectedCourse$: Observable<Course | null>;

  constructor(private adminService: AdminService) {
    // Khởi tạo các observable
    this.filteredCourses$ = of([]);
    // selectedCourse$ chỉ phát ra giá trị khi giá trị của form là một đối tượng Course
    this.selectedCourse$ = this.courseSelectorForm.valueChanges.pipe(
      map(value => (typeof value === 'object' && value !== null) ? value : null)
    );
  }

  ngOnInit(): void {
    this.adminService.getCourses().subscribe((courses: Course[]) => {
      this.allCourses = courses;
    });

    // Cài đặt bộ lọc cho autocomplete
    this.filteredCourses$ = this.courseSelectorForm.valueChanges.pipe(
      startWith(''),
      map(value => (typeof value === 'string' ? value : value?.name || '')),
      map(name => (name ? this._filter(name) : this.allCourses.slice()))
    );
  }

  // Hàm để hiển thị tên trong input của mat-autocomplete
  displayFn(course: Course): string {
    return course && course.name ? `${course.name} (${course.semester})` : '';
  }

  private _filter(name: string): Course[] {
    const filterValue = name.toLowerCase();
    return this.allCourses.filter(course => course.name.toLowerCase().includes(filterValue));
  }
}