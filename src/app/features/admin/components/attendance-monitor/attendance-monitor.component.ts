// Đường dẫn: src/app/features/admin/components/attendance-monitor/attendance-monitor.component.ts

import { Component, Input, OnChanges, SimpleChanges, ViewChild, AfterViewInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog'; // <-- BƯỚC 1: IMPORT MATDIALOG
import { AdminService, AttendanceRecord } from '../../services/admin.service';
import { FormControl } from '@angular/forms';
import { AttendanceCreateDialogComponent } from '../dialogs/attendance-create-dialog/attendance-create-dialog.component';

@Component({
  selector: 'app-attendance-monitor',
  standalone: false,
  templateUrl: './attendance-monitor.component.html',
  styleUrls: ['./attendance-monitor.component.scss']
})
export class AttendanceMonitorComponent implements OnChanges, AfterViewInit {
  // Nhận courseId từ component cha
  @Input() courseId!: number;

  // Cấu hình cho bảng dữ liệu
  displayedColumns: string[] = ['attendanceDate', 'studentName', 'isPresent', 'note'];
  dataSource = new MatTableDataSource<AttendanceRecord>();
  isLoading = false;

  // FormControl để chọn ngày
  dateFilter = new FormControl<Date | null>(null);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private adminService: AdminService,
    private snackBar: MatSnackBar,
    public dialog: MatDialog // <-- BƯỚC 2: INJECT MATDIALOG VÀO CONSTRUCTOR
  ) {}

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    // Lắng nghe sự thay đổi của bộ lọc ngày
    this.dateFilter.valueChanges.subscribe(() => {
      this.loadAttendance();
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['courseId'] && changes['courseId'].currentValue) {
      // Reset bộ lọc ngày và tải lại dữ liệu khi chọn môn học mới
      this.dateFilter.setValue(null, { emitEvent: false }); // emitEvent: false để tránh gọi loadAttendance 2 lần
      this.loadAttendance();
    }
  }

  // Tải dữ liệu điểm danh
  loadAttendance(): void {
    if (!this.courseId) return;

    this.isLoading = true;
    const selectedDate = this.dateFilter.value;
    // Chuyển đổi Date object sang chuỗi 'YYYY-MM-DD' nếu có
    const dateString = selectedDate ? new Date(selectedDate).toISOString().split('T')[0] : undefined;

    this.adminService.getAttendanceByCourse(this.courseId, dateString).subscribe({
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

  // Chức năng tạo phiên điểm danh mới
  openCreateAttendanceDialog(): void {
    const dialogRef = this.dialog.open(AttendanceCreateDialogComponent, {
      width: '600px',
      data: { courseId: this.courseId },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadAttendance();
      }
    });
  }

  private showNotification(message: string, panelClass: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: [panelClass]
    });
  }
}