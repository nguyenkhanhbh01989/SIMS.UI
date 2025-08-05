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
  public displayedColumns: string[] = ['component', 'score', 'grade']; // Updated columns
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

  // Helper methods for UI
  getGradeData(grade: MyGrade): any[] {
    return [
      { 
        component: 'Midterm Score', 
        description: 'Mid-semester assessment',
        score: grade.midterm,
        isTotal: false
      },
      { 
        component: 'Final Score', 
        description: 'End-of-semester assessment',
        score: grade.final,
        isTotal: false
      },
      { 
        component: 'Other Score', 
        description: 'Additional assessments',
        score: grade.other,
        isTotal: false
      },
      { 
        component: 'Total Score', 
        description: 'Overall performance',
        score: grade.total,
        isTotal: true
      }
    ];
  }

  getScorePercentage(score: number): number {
    if (!score) return 0;
    return Math.min((score / 100) * 100, 100);
  }

  getGradeClass(score: number): string {
    if (!score) return '';
    if (score >= 90) return 'grade-excellent';
    if (score >= 80) return 'grade-good';
    if (score >= 70) return 'grade-average';
    if (score >= 60) return 'grade-below-average';
    return 'grade-poor';
  }

  getGradeIcon(score: number): string {
    if (!score) return '';
    if (score >= 90) return 'star';
    if (score >= 80) return 'thumb_up';
    if (score >= 70) return 'check_circle';
    if (score >= 60) return 'warning';
    return 'error';
  }

  getGradeText(score: number): string {
    if (!score) return '';
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  }

  getPerformanceTrend(grade: MyGrade): string {
    const scores = [grade.midterm, grade.final, grade.other].filter(s => s !== null && s !== undefined);
    if (scores.length < 2) return 'Insufficient data to determine trend';
    
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    if (avg >= 90) return 'Excellent performance across all components';
    if (avg >= 80) return 'Good performance with room for improvement';
    if (avg >= 70) return 'Average performance, consider additional study';
    return 'Below average performance, seek academic support';
  }

  getRecommendations(grade: MyGrade): string {
    const total = grade.total;
    if (!total) return 'Complete all assessments to receive recommendations';
    
    if (total >= 90) return 'Maintain your excellent performance!';
    if (total >= 80) return 'Focus on areas of improvement to reach excellence';
    if (total >= 70) return 'Consider additional study time and tutoring';
    if (total >= 60) return 'Seek academic advising and support services';
    return 'Contact your instructor for personalized guidance';
  }

  private showNotification(message: string, panelClass: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: [panelClass]
    });
  }
}
