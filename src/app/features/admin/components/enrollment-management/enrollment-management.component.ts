// Đường dẫn: src/app/features/admin/components/enrollment-management/enrollment-management.component.ts

import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService, Enrollment, Course } from '../../services/admin.service';
import { EnrollmentDialogComponent } from '../dialogs/enrollment-dialog/enrollment-dialog.component';
import { FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged, startWith, switchMap, catchError } from 'rxjs/operators';
import { Observable, of } from 'rxjs';

@Component({
  selector: 'app-enrollment-management',
  standalone: false,
  templateUrl: './enrollment-management.component.html',
  styleUrls: ['./enrollment-management.component.scss']
})
export class EnrollmentManagementComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['courseInfo', 'studentInfo', 'enrolledAt', 'actions'];
  dataSource = new MatTableDataSource<Enrollment>();
  isLoading = true;

  courseFilter = new FormControl<number | 'all'>('all');
  searchFilter = new FormControl('');
  
  courses$: Observable<Course[]>;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private adminService: AdminService,
    public dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {
    this.courses$ = this.adminService.getCourses();
  }

  ngOnInit(): void {
    // Logic sẽ được xử lý trong ngAfterViewInit
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.sortingDataAccessor = (item, property) => {
        switch (property) {
            case 'courseInfo': return item.courseName;
            case 'studentInfo': return item.studentName;
            default: return (item as any)[property];
        }
    };
    
    // Lắng nghe sự thay đổi của bộ lọc môn học
    this.courseFilter.valueChanges.pipe(
      startWith('all'),
      // **SỬA LỖI:** Không dùng tap và finalize ở đây
      switchMap(courseId => {
        this.isLoading = true; // <-- Đặt isLoading = true ngay trước khi gọi API
        const request$ = courseId === 'all'
          ? this.adminService.getEnrollments()
          : this.adminService.getEnrollmentsByCourseId(courseId as number);
        
        return request$.pipe(
          catchError(() => {
            this.showNotification('Error loading enrollments', 'error');
            return of([]); // Trả về mảng rỗng nếu có lỗi
          })
        );
      })
    ).subscribe((data: Enrollment[]) => {
      this.isLoading = false; // <-- Đặt isLoading = false khi nhận được dữ liệu (kể cả khi lỗi)
      this.dataSource.data = data;
      this.dataSource.paginator = this.paginator;
      this.applyClientSideFilter();
    });

    // Lắng nghe sự thay đổi của ô tìm kiếm
    this.searchFilter.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(() => this.applyClientSideFilter());
  }

  applyClientSideFilter() {
    this.dataSource.filter = (this.searchFilter.value || '').trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  openEnrollmentDialog(): void {
    const dialogRef = this.dialog.open(EnrollmentDialogComponent, {
      width: '450px',
      disableClose: true,
      panelClass: 'custom-dialog-container'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // Tải lại dữ liệu bằng cách kích hoạt lại valueChanges
        this.courseFilter.setValue(this.courseFilter.value);
      }
    });
  }

  deleteEnrollment(enrollment: Enrollment): void {
    const confirmation = confirm(`Are you sure you want to unenroll "${enrollment.studentName}" from the course "${enrollment.courseName}"?`);

    if (confirmation) {
        this.adminService.deleteEnrollment(enrollment.courseId, enrollment.studentId).subscribe({
          next: () => {
            this.showNotification('Enrollment deleted successfully', 'success');
            this.courseFilter.setValue(this.courseFilter.value);
          },
          error: (err: any) => this.showNotification(`Error deleting enrollment: ${err.error?.message || 'Unknown error'}`, 'error')
        });
    }
  }

  getAvatarText(name: string): string {
    if (!name || name.trim() === 'N/A' || name.trim() === '') {
      return '?';
    }
    const nameParts = name.trim().split(' ');
    const firstInitial = nameParts[0] ? nameParts[0][0] : '';
    const lastInitial = nameParts.length > 1 ? nameParts[nameParts.length - 1][0] : '';
    return (firstInitial + lastInitial).toUpperCase();
  }

  private showNotification(message: string, panelClass: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: [panelClass, 'custom-snackbar']
    });
  }
}