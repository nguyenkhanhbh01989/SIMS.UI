// Đường dẫn: src/app/features/admin/components/course-management/course-management.component.ts

import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService, Course } from '../../services/admin.service';
import { CourseDialogComponent } from '../dialogs/course-dialog/course-dialog.component';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-course-management',
  standalone: false,
  templateUrl: './course-management.component.html',
  styleUrls: ['./course-management.component.scss']
})
export class CourseManagementComponent implements OnInit, AfterViewInit {
  // **CẢI TIẾN UI:** Cập nhật lại các cột
  displayedColumns: string[] = ['courseInfo', 'semester', 'teacherName', 'duration', 'actions'];
  dataSource = new MatTableDataSource<Course>();
  isLoading = true;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private adminService: AdminService,
    public dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadCourses();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    // Tùy chỉnh cách sort cho cột tổng hợp
    this.dataSource.sortingDataAccessor = (item, property) => {
      switch (property) {
        case 'courseInfo': return item.name;
        default: return (item as any)[property];
      }
    };
  }

  loadCourses(): void {
    this.isLoading = true;
    this.adminService.getCourses()
      .pipe(
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (data) => {
          this.dataSource.data = data;
        },
        error: (err) => this.showNotification('Error loading courses', 'error')
      });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  openCourseDialog(course?: Course): void {
    const dialogRef = this.dialog.open(CourseDialogComponent, {
      width: '500px',
      data: course ? { courseId: course.id } : null,
      disableClose: true,
      panelClass: 'custom-dialog-container'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadCourses();
      }
    });
  }

  // **ĐÃ SỬA LẠI:** Sử dụng confirm() của trình duyệt
  deleteCourse(course: Course): void {
    const confirmation = confirm(`Are you sure you want to delete the course "${course.name}"? This will also remove all related schedules and enrollments.`);
    
    if (confirmation) {
      this.adminService.deleteCourse(course.id).subscribe({
        next: () => {
          this.showNotification('Course deleted successfully', 'success');
          this.loadCourses();
        },
        error: (err) => this.showNotification(`Error deleting course: ${err.error?.message || 'Unknown error'}`, 'error')
      });
    }
  }

  private showNotification(message: string, panelClass: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: [panelClass, 'custom-snackbar']
    });
  }
}