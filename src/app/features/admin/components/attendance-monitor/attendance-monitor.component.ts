// Đường dẫn: src/app/features/admin/components/attendance-monitor/attendance-monitor.component.ts

import { Component, Input, OnChanges, SimpleChanges, ViewChild, AfterViewInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { AdminService, AttendanceRecord } from '../../services/admin.service';
import { FormControl } from '@angular/forms';
import { AttendanceCreateDialogComponent } from '../dialogs/attendance-create-dialog/attendance-create-dialog.component';
import { finalize, debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-attendance-monitor',
  standalone: false,
  templateUrl: './attendance-monitor.component.html',
  styleUrls: ['./attendance-monitor.component.scss']
})
export class AttendanceMonitorComponent implements OnChanges, AfterViewInit {
  @Input() courseId!: number;

  // **CẢI TIẾN UI:** Cập nhật lại các cột
  displayedColumns: string[] = ['attendanceDate', 'student', 'isPresent', 'note'];
  dataSource = new MatTableDataSource<AttendanceRecord>();
  isLoading = false;

  // FormControl cho các bộ lọc
  dateFilter = new FormControl<Date | null>(null);
  searchFilter = new FormControl('');

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private adminService: AdminService,
    private snackBar: MatSnackBar,
    public dialog: MatDialog
  ) {}

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.dataSource.sortingDataAccessor = (item, property) => {
        switch (property) {
            case 'student': return item.studentName;
            default: return (item as any)[property];
        }
    };

    // Lắng nghe sự thay đổi của bộ lọc ngày
    this.dateFilter.valueChanges.subscribe(() => {
      this.loadAttendance();
    });

    // Lắng nghe sự thay đổi của ô tìm kiếm
    this.searchFilter.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(value => {
      this.dataSource.filter = (value || '').trim().toLowerCase();
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['courseId'] && changes['courseId'].currentValue) {
      this.dateFilter.setValue(null, { emitEvent: false });
      this.searchFilter.setValue('', { emitEvent: false });
      this.loadAttendance();
    }
  }

  loadAttendance(): void {
    if (!this.courseId) return;

    this.isLoading = true;
    const selectedDate = this.dateFilter.value;
    const dateString = selectedDate ? new Date(selectedDate).toISOString().split('T')[0] : undefined;

    this.adminService.getAttendanceByCourse(this.courseId, dateString)
      .pipe(
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (data: AttendanceRecord[]) => {
          this.dataSource.data = data;
        },
        error: (err: any) => {
          this.showNotification('Error loading attendance data', 'error');
        }
      });
  }

  openCreateAttendanceDialog(): void {
    const dialogRef = this.dialog.open(AttendanceCreateDialogComponent, {
      width: '700px',
      data: { courseId: this.courseId },
      disableClose: true,
      panelClass: 'custom-dialog-container'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadAttendance();
      }
    });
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