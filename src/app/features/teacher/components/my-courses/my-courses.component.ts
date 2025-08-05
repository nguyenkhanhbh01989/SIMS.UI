// Đường dẫn: src/app/features/teacher/components/my-courses/my-courses.component.ts

import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TeacherService, TeacherCourse } from '../../services/teacher.service';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-my-courses',
  standalone: false,
  templateUrl: './my-courses.component.html',
  styleUrls: ['./my-courses.component.scss']
})
export class MyCoursesComponent implements OnInit, AfterViewInit {
  // Cấu hình cho bảng
  displayedColumns: string[] = ['id', 'name', 'semester', 'studentCount', 'actions'];
  dataSource = new MatTableDataSource<TeacherCourse>();
  isLoading = true;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private teacherService: TeacherService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadCourses();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadCourses(): void {
    this.isLoading = true;
    this.teacherService.getMyCourses()
      .pipe(
        // **CẢI TIẾN UX:** Đảm bảo spinner luôn tắt sau khi API hoàn thành
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (data) => {
          this.dataSource.data = data;
        },
        error: (err) => {
          this.showNotification('Error loading courses', 'error');
        }
      });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  private showNotification(message: string, panelClass: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: [panelClass, 'custom-snackbar']
    });
  }
}