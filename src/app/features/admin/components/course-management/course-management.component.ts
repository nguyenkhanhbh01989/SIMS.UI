// Đường dẫn: src/app/features/admin/components/course-management/course-management.component.ts

import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService, Course } from '../../services/admin.service';
import { CourseDialogComponent } from '../dialogs/course-dialog/course-dialog.component';
// Import một component dialog xác nhận chung (sẽ tạo sau)
// import { ConfirmDialogComponent } from 'src/app/shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-course-management',
  standalone: false,
  templateUrl: './course-management.component.html',
  styleUrls: ['./course-management.component.scss']
})
export class CourseManagementComponent implements OnInit, AfterViewInit {
  // **THAY ĐỔI:** Cập nhật các cột để khớp với API mới
  displayedColumns: string[] = ['id', 'name', 'semester', 'teacherName', 'createdAt', 'actions'];
  dataSource = new MatTableDataSource<Course>();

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
  }

  // Tải danh sách môn học
  loadCourses(): void {
    this.adminService.getCourses().subscribe({
      next: (data) => {
        this.dataSource.data = data;
      },
      error: (err) => this.showNotification('Error loading courses', 'error')
    });
  }

  // Áp dụng bộ lọc tìm kiếm phía client
  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  // Mở dialog để thêm hoặc chỉnh sửa môn học
  openCourseDialog(course?: Course): void {
    const dialogRef = this.dialog.open(CourseDialogComponent, {
      width: '450px',
      data: course ? { courseId: course.id } : null, // Chỉ truyền courseId nếu là chế độ sửa
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadCourses();
      }
    });
  }

  // Xóa một môn học (sử dụng confirm đơn giản)
  deleteCourse(course: Course): void {
    const confirmation = confirm(`Are you sure you want to delete the course "${course.name}"?`);
    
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

  // Hiển thị thông báo
  private showNotification(message: string, panelClass: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: [panelClass]
    });
  }
}