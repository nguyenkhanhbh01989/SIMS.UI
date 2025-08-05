// Đường dẫn: src/app/features/student/components/my-enrolled-courses/my-enrolled-courses.component.ts

import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatSnackBar } from '@angular/material/snack-bar';
import { StudentService, StudentCourse } from '../../services/student.service';

@Component({
  selector: 'app-my-enrolled-courses',
  standalone: false,
  templateUrl: './my-enrolled-courses.component.html',
  styleUrls: ['./my-enrolled-courses.component.scss']
})
export class MyEnrolledCoursesComponent implements OnInit, AfterViewInit {
  // Cấu hình cho bảng
  displayedColumns: string[] = ['id', 'name', 'semester', 'teacherName', 'actions'];
  dataSource = new MatTableDataSource<StudentCourse>();
  isLoading = true;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private studentService: StudentService,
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
    this.studentService.getMyCourses().subscribe({
      next: (data) => {
        this.dataSource.data = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.showNotification('Error loading your courses', 'error');
      }
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  // Helper methods for statistics
  getActiveCoursesCount(): number {
    // For now, return total courses as active (you can modify this logic based on your needs)
    return this.dataSource.data.length;
  }

  getCompletedCoursesCount(): number {
    // For now, return 0 as completed (you can modify this logic based on your needs)
    return 0;
  }

  private showNotification(message: string, panelClass: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: [panelClass]
    });
  }
}