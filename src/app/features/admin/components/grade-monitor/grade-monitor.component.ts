// Đường dẫn: src/app/features/admin/components/grade-monitor/grade-monitor.component.ts

import { Component, Input, OnChanges, SimpleChanges, ViewChild, AfterViewInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
// **SỬA LẠI DÒNG IMPORT NÀY**
import { AdminService, StudentGrade } from '../../services/admin.service';
// import { StudentGrade } from '../../models/student-grade.model'; // <-- XÓA DÒNG CŨ
import { GradeEditDialogComponent } from '../dialogs/grade-edit-dialog/grade-edit-dialog.component';

@Component({
  selector: 'app-grade-monitor',
  standalone: false,
  templateUrl: './grade-monitor.component.html',
  styleUrls: ['./grade-monitor.component.scss']
})
export class GradeMonitorComponent implements OnChanges, AfterViewInit {
  // Nhận courseId từ component cha (MonitoringComponent)
  @Input() courseId!: number;

  // Cấu hình cho bảng dữ liệu
  displayedColumns: string[] = ['studentId', 'studentName', 'midterm', 'final', 'total', 'updatedAt', 'actions'];
  dataSource = new MatTableDataSource<StudentGrade>();
  isLoading = false;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private adminService: AdminService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  // Gán Paginator và Sort sau khi view được khởi tạo
  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  // Tự động chạy khi giá trị @Input() courseId thay đổi
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['courseId'] && changes['courseId'].currentValue) {
      this.loadGrades();
    }
  }

  // Tải danh sách điểm của môn học
  loadGrades(): void {
    if (!this.courseId) return;

    this.isLoading = true;
    this.adminService.getGradesByCourse(this.courseId).subscribe({
      next: (data: StudentGrade[]) => { // Thêm kiểu dữ liệu để rõ ràng hơn
        this.dataSource.data = data;
        this.isLoading = false;
      },
      error: (err: any) => { // Thêm kiểu dữ liệu để rõ ràng hơn
        this.isLoading = false;
        this.showNotification('Error loading grades', 'error');
      }
    });
  }

  // Áp dụng bộ lọc tìm kiếm
  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

   // Mở dialog để sửa điểm
  openGradeEditDialog(grade: StudentGrade): void {
    const dialogRef = this.dialog.open(GradeEditDialogComponent, {
      width: '400px',
      data: {
        courseId: this.courseId,
        gradeData: grade
      },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadGrades();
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