// Đường dẫn: src/app/features/student/components/my-attendance/my-attendance.component.ts

import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatSnackBar } from '@angular/material/snack-bar';
import { StudentService, MyAttendanceStatus, AttendanceRecord } from '../../services/student.service';
import { AuthService } from '../../../../core/services/auth.service'; // Import AuthService để lấy ID sinh viên
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-my-attendance',
  standalone: false,
  templateUrl: './my-attendance.component.html',
  styleUrls: ['./my-attendance.component.scss']
})
export class MyAttendanceComponent implements OnInit, AfterViewInit {
  // Cấu hình bảng
  displayedColumns: string[] = ['attendanceDate', 'status', 'note'];
  dataSource = new MatTableDataSource<MyAttendanceStatus>();
  isLoading = true;
  private courseId!: number;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private studentService: StudentService,
    private authService: AuthService, // Inject AuthService
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.courseId = +id;
      this.loadAttendance();
    } else {
      this.isLoading = false;
      this.showNotification('Could not determine the course.', 'error');
    }
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadAttendance(): void {
    this.isLoading = true;
    const currentUserId = this.authService.currentUserValue?.id;

      if (!currentUserId) {
      this.isLoading = false;
      this.showNotification('Could not verify current user.', 'error');
      return;
    }

    this.studentService.getAttendanceHistory(this.courseId).pipe(
      map((records: AttendanceRecord[]) => {
        return records
          .filter(record => record.studentId === +currentUserId)
          .map(record => {
            // **SỬA LẠI Ở ĐÂY**
            // Khai báo rõ ràng kiểu trả về của đối tượng này là MyAttendanceStatus
            const statusObject: MyAttendanceStatus = {
              attendanceDate: record.attendanceDate,
              status: record.isPresent ? 'Present' : 'Absent',
              note: record.note
            };
            return statusObject;
          });
      })
    ).subscribe({
      next: (data) => {
        this.dataSource.data = data; // Bây giờ 'data' đã có kiểu chính xác
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.showNotification('Error loading your attendance history.', 'error');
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