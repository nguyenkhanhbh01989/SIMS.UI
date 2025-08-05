// Đường dẫn: src/app/features/teacher/components/student-list/student-list.component.ts

import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TeacherService, StudentInCourse } from '../../services/teacher.service';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-student-list',
  standalone: false,
  templateUrl: './student-list.component.html',
  styleUrls: ['./student-list.component.scss']
})
export class StudentListComponent implements OnInit, AfterViewInit {
  // **CẢI TIẾN UI:** Thêm cột 'avatar'
  displayedColumns: string[] = ['avatar', 'studentId', 'fullName', 'email', 'enrolledAt'];
  dataSource = new MatTableDataSource<StudentInCourse>();
  isLoading = true;
  private courseId!: number;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private teacherService: TeacherService,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    const id = this.route.parent?.snapshot.paramMap.get('id');
    if (id) {
      this.courseId = +id;
      this.loadStudents();
    } else {
      this.isLoading = false;
      this.showNotification('Could not determine the course.', 'error');
    }
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadStudents(): void {
    this.isLoading = true;
    this.teacherService.getStudentsByCourse(this.courseId)
      .pipe(
        // **CẢI TIẾN UX:** Đảm bảo spinner luôn tắt
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (data) => {
          this.dataSource.data = data;
        },
        error: (err) => {
          this.showNotification('Error loading student list', 'error');
        }
      });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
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