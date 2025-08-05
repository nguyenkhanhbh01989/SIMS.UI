// Đường dẫn: src/app/features/teacher/components/grade-management/grade-management.component.ts

import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TeacherService, StudentGrade } from '../../services/teacher.service';
import { GradeDialogComponent } from '../dialogs/grade-dialog/grade-dialog.component';

@Component({
  selector: 'app-grade-management',
  standalone: false,
  templateUrl: './grade-management.component.html',
  styleUrls: ['./grade-management.component.scss']
})
export class GradeManagementComponent implements OnInit, AfterViewInit {
  // Cấu hình bảng
  displayedColumns: string[] = ['studentId', 'studentName', 'midterm', 'final', 'other', 'total', 'updatedAt', 'actions'];
  dataSource = new MatTableDataSource<StudentGrade>();
  isLoading = true;
  private courseId!: number;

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
      this.loadGrades();
    } else {
      this.isLoading = false;
      this.showNotification('Could not determine the course.', 'error');
    }
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadGrades(): void {
    this.isLoading = true;
    this.teacherService.getGradesByCourse(this.courseId).subscribe({
      next: (data) => {
        this.dataSource.data = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.showNotification('Error loading grades', 'error');
      }
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  // Mở dialog để sửa điểm
  openGradeDialog(gradeData: StudentGrade): void {
    const dialogRef = this.dialog.open(GradeDialogComponent, {
      width: '450px',
      data: {
        courseId: this.courseId,
        gradeData: { ...gradeData } // Truyền một bản sao để tránh thay đổi dữ liệu gốc
      },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadGrades(); // Tải lại bảng điểm sau khi cập nhật thành công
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