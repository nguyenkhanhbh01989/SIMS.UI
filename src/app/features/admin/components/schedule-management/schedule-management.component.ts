// Đường dẫn: src/app/features/admin/components/schedule-management/schedule-management.component.ts

import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService, ScheduleView } from '../../services/admin.service';
import { ScheduleDialogComponent } from '../dialogs/schedule-dialog/schedule-dialog.component';
import { finalize } from 'rxjs/operators';
// Không cần import ConfirmDialogComponent nữa

@Component({
  selector: 'app-schedule-management',
  standalone: false,
  templateUrl: './schedule-management.component.html',
  styleUrls: ['./schedule-management.component.scss']
})
export class ScheduleManagementComponent implements OnInit, AfterViewInit {
  // **CẢI TIẾN UI:** Cập nhật lại các cột
  displayedColumns: string[] = ['classInfo', 'dayOfWeek', 'time', 'location', 'actions'];
  dataSource = new MatTableDataSource<ScheduleView>();
  isLoading = true;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private adminService: AdminService,
    public dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadSchedules();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    // Tùy chỉnh cách sort cho cột tổng hợp
    this.dataSource.sortingDataAccessor = (item, property) => {
      switch (property) {
        case 'classInfo': return item.courseName;
        default: return (item as any)[property];
      }
    };
  }

  loadSchedules(): void {
    this.isLoading = true;
    this.adminService.getSchedules()
      .pipe(
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (data) => {
          this.dataSource.data = data;
        },
        error: (err) => {
          this.showNotification('Error loading schedules', 'error');
        }
      });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  openScheduleDialog(schedule?: ScheduleView): void {
    const dialogRef = this.dialog.open(ScheduleDialogComponent, {
      width: '500px',
      data: schedule ? { scheduleId: schedule.id, courseId: schedule.courseId } : null,
      disableClose: true,
      panelClass: 'custom-dialog-container'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadSchedules();
      }
    });
  }

  // **GIỮ NGUYÊN:** Sử dụng confirm() của trình duyệt
  deleteSchedule(schedule: ScheduleView): void {
    if (confirm(`Are you sure you want to delete the schedule for "${schedule.courseName}" on ${schedule.dayOfWeek}?`)) {
      this.adminService.deleteSchedule(schedule.id).subscribe({
        next: () => {
          this.showNotification('Schedule deleted successfully', 'success');
          this.loadSchedules();
        },
        error: (err) => this.showNotification(`Error deleting schedule: ${err.error?.message || 'Unknown error'}`, 'error')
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