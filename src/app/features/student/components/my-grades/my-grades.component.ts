// Đường dẫn: src/app/features/student/components/my-grades/my-grades.component.ts

import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { StudentService, MyGrade } from '../../services/student.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-my-grades',
  standalone: false,
  templateUrl: './my-grades.component.html',
  styleUrls: ['./my-grades.component.scss']
})
export class MyGradesComponent implements OnInit {
  // Sử dụng observable để làm việc với async pipe
  public gradeData$: Observable<MyGrade | null>;
  public displayedColumns: string[] = ['item', 'score']; // Cột cho bảng điểm
  public isLoading = true;
  private courseId!: number;

  constructor(
    private studentService: StudentService,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {
    // Khởi tạo observable rỗng để tránh lỗi template
    this.gradeData$ = of(null);
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.courseId = +id;
      this.loadGrades();
    } else {
      this.isLoading = false;
      this.showNotification('Could not determine the course.', 'error');
    }
  }

  loadGrades(): void {
    this.isLoading = true;
    this.gradeData$ = this.studentService.getMyGrades(this.courseId).pipe(
      catchError(err => {
        this.showNotification('Error loading your grades for this course.', 'error');
        return of(null); // Trả về null nếu có lỗi
      })
    );
    // Theo dõi khi observable hoàn thành để tắt spinner
    this.gradeData$.subscribe(() => this.isLoading = false);
  }

  private showNotification(message: string, panelClass: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: [panelClass]
    });
  }
}
