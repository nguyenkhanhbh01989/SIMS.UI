// Đường dẫn: src/app/features/admin/components/enrollment-management/enrollment-management.component.ts

import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService, Enrollment } from '../../services/admin.service';
import { EnrollmentDialogComponent } from '../dialogs/enrollment-dialog/enrollment-dialog.component';

@Component({
  selector: 'app-enrollment-management',
  standalone: false,
  templateUrl: './enrollment-management.component.html',
  styleUrls: ['./enrollment-management.component.scss']
})
export class EnrollmentManagementComponent implements OnInit, AfterViewInit {
  // **THAY ĐỔI:** Cập nhật các cột để khớp với API mới
  displayedColumns: string[] = ['courseName', 'studentName', 'studentEmail', 'enrolledAt', 'actions'];
  dataSource = new MatTableDataSource<Enrollment>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private adminService: AdminService,
    public dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadEnrollments();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    // **CẬP NHẬT:** Đơn giản hóa filterPredicate vì dữ liệu đã phẳng
    this.dataSource.filterPredicate = (data: Enrollment, filter: string) => {
      const dataStr = Object.values(data).join(' ').toLowerCase();
      return dataStr.includes(filter);
    };
  }

  loadEnrollments(): void {
    this.adminService.getEnrollments().subscribe({
      next: (data) => {
        this.dataSource.data = data;
      },
      error: (err) => this.showNotification('Error loading enrollments', 'error')
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  // Mở dialog để thêm đăng ký mới
  openEnrollmentDialog(): void {
    const dialogRef = this.dialog.open(EnrollmentDialogComponent, {
      width: '450px',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadEnrollments();
      }
    });
  }

  // Xóa một đăng ký
  deleteEnrollment(enrollment: Enrollment): void {
    const confirmation = confirm(`Are you sure you want to unenroll "${enrollment.studentName}" from the course "${enrollment.courseName}"?`);
    
    if (confirmation) {
      // **CẬP NHẬT:** Truyền đúng các tham số
      this.adminService.deleteEnrollment(enrollment.courseId, enrollment.studentId).subscribe({
        next: () => {
          this.showNotification('Enrollment deleted successfully', 'success');
          this.loadEnrollments();
        },
        error: (err) => this.showNotification(`Error deleting enrollment: ${err.error?.message || 'Unknown error'}`, 'error')
      });
    }
  }

  private showNotification(message: string, panelClass: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: [panelClass]
    });
  }
}