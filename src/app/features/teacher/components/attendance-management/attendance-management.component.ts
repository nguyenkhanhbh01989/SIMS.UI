// Đường dẫn: src/app/features/teacher/components/attendance-management/attendance-management.component.ts

import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TeacherService, AttendanceRecord } from '../../services/teacher.service';
import { FormControl } from '@angular/forms';
// Chúng ta sẽ tạo dialog này ở bước sau
import { AttendanceDialogComponent } from '../dialogs/attendance-dialog/attendance-dialog.component';

@Component({
  selector: 'app-attendance-management',
  standalone: false,
  templateUrl: './attendance-management.component.html',
  styleUrls: ['./attendance-management.component.scss']
})
export class AttendanceManagementComponent implements OnInit, AfterViewInit {
  // Cấu hình bảng
  displayedColumns: string[] = ['attendanceDate', 'studentName', 'isPresent', 'note'];
  dataSource = new MatTableDataSource<AttendanceRecord>();
  isLoading = true;
  private courseId!: number;

  // FormControl để chọn ngày
  dateFilter = new FormControl<Date | null>(null);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private teacherService: TeacherService,
    private route: ActivatedRoute,
    public dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    const id = this.route.parent?.snapshot.paramMap.get('id');
    if (id) {
      this.courseId = +id;
      this.loadAttendance(); // Tải dữ liệu lần đầu
    } else {
      this.isLoading = false;
      this.showNotification('Could not determine the course.', 'error');
    }
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    // Lắng nghe sự thay đổi của bộ lọc ngày
    this.dateFilter.valueChanges.subscribe(() => {
      this.loadAttendance();
    });
  }

  // Tải dữ liệu điểm danh
  loadAttendance(): void {
    this.isLoading = true;
    const selectedDate = this.dateFilter.value;
    // Chuyển đổi Date object sang chuỗi 'YYYY-MM-DD' nếu có
    const dateString = selectedDate ? new Date(selectedDate).toISOString().split('T')[0] : undefined;

    this.teacherService.getAttendanceByCourse(this.courseId, dateString).subscribe({
      next: (data) => {
        this.dataSource.data = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.showNotification('Error loading attendance data', 'error');
      }
    });
  }

  // Mở dialog để tạo phiên điểm danh mới
  openAttendanceDialog(): void {
    const dialogRef = this.dialog.open(AttendanceDialogComponent, {
      width: '700px', // Dialog này cần rộng hơn
      data: { courseId: this.courseId },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // Tải lại dữ liệu sau khi tạo phiên mới thành công
        this.loadAttendance();
      }
    });
  }

  // Helper methods for statistics
  getPresentCount(): number {
    return this.dataSource.data.filter(record => record.isPresent).length;
  }

  getAbsentCount(): number {
    return this.dataSource.data.filter(record => !record.isPresent).length;
  }

  getTotalCount(): number {
    return this.dataSource.data.length;
  }

  getAttendanceRate(): number {
    const total = this.getTotalCount();
    if (total === 0) return 0;
    const present = this.getPresentCount();
    return Math.round((present / total) * 100);
  }

  private showNotification(message: string, panelClass: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: [panelClass]
    });
  }
}