// Đường dẫn: src/app/features/teacher/components/course-detail/course-detail.component.ts

import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TeacherService } from '../../services/teacher.service';
import { Observable, map } from 'rxjs';

@Component({
  selector: 'app-course-detail',
  standalone: false,
  templateUrl: './course-detail.component.html',
  styleUrls: ['./course-detail.component.scss']
})
export class CourseDetailComponent implements OnInit {
  courseId!: number;
  // Sử dụng observable để lấy tên môn học và hiển thị trên tiêu đề
  courseName$: Observable<string>;

  // Danh sách các tab để render
  navLinks: { label: string; link: string; icon: string; }[];

  constructor(
    private route: ActivatedRoute,
    private teacherService: TeacherService // Inject service để lấy thông tin môn học
  ) {
    this.navLinks = [];
    // Khởi tạo observable rỗng
    this.courseName$ = this.route.paramMap.pipe(
      map(params => params.get('id') || ''),
      // Chuyển đổi id thành tên môn học (ví dụ, có thể gọi API ở đây nếu cần)
      // Tạm thời chúng ta chỉ hiển thị ID
      map(id => `Course #${id}`)
    );
  }

  ngOnInit(): void {
    // Lấy courseId từ URL một cách an toàn
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.courseId = +id;
      // Khởi tạo các link cho tab, trỏ đến các child route
      this.navLinks = [
        { label: 'Student List', link: `./students`, icon: 'groups' },
        { label: 'Grade Management', link: `./grades`, icon: 'grading' },
        { label: 'Attendance', link: `./attendance`, icon: 'checklist' }
      ];
    } else {
      // Xử lý trường hợp không có ID, ví dụ chuyển hướng về trang trước
      console.error("Course ID is missing!");
    }
  }

  // Helper methods for statistics
  getStudentCount(): number {
    // Mock data - replace with actual service call
    return 25;
  }

  getSessionCount(): number {
    // Mock data - replace with actual service call
    return 12;
  }

  getAttendanceRate(): number {
    // Mock data - replace with actual service call
    return 85;
  }
}