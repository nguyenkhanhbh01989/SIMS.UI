// Đường dẫn: src/app/features/admin/components/grade-monitor/grade-monitor.component.ts

import { Component, Input, OnChanges, SimpleChanges, ViewChild, AfterViewInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService, StudentGrade } from '../../services/admin.service';
import { GradeEditDialogComponent } from '../dialogs/grade-edit-dialog/grade-edit-dialog.component';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-grade-monitor',
  standalone: false,
  templateUrl: './grade-monitor.component.html',
  styleUrls: ['./grade-monitor.component.scss']
})
export class GradeMonitorComponent implements OnChanges, AfterViewInit {
  @Input() courseId!: number;

  // **CẢI TIẾN UI:** Cập nhật lại các cột
  displayedColumns: string[] = ['student', 'midterm', 'final', 'other', 'total', 'updatedAt', 'actions'];
  dataSource = new MatTableDataSource<StudentGrade>();
  isLoading = false;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private adminService: AdminService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    // Tùy chỉnh cách sort cho cột tổng hợp
    this.dataSource.sortingDataAccessor = (item, property) => {
      switch (property) {
        case 'student': return item.studentName;
        default: return (item as any)[property];
      }
    };
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['courseId'] && changes['courseId'].currentValue) {
      this.loadGrades();
    }
  }

  loadGrades(): void {
    if (!this.courseId) return;

    this.isLoading = true;
    this.adminService.getGradesByCourse(this.courseId)
      .pipe(
        // **CẢI TIẾN UX:** Đảm bảo spinner luôn tắt
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (data: StudentGrade[]) => {
          this.dataSource.data = data;
        },
        error: (err: any) => {
          this.showNotification('Error loading grades', 'error');
        }
      });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  openGradeEditDialog(grade: StudentGrade): void {
    const dialogRef = this.dialog.open(GradeEditDialogComponent, {
      width: '500px', // Tăng chiều rộng một chút
      data: {
        courseId: this.courseId,
        gradeData: { ...grade } // Truyền bản sao
      },
      disableClose: true,
      panelClass: 'grade-dialog-container'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadGrades();
      }
    });
  }

  // **CẢI TIẾN UI:** Hàm để lấy chữ cái đầu cho avatar
  getAvatarText(name: string): string {
    if (!name || name.trim() === 'N/A') {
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