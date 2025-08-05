// Đường dẫn: src/app/features/student/services/student.service.ts

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

// --- INTERFACES MỚI ĐỂ KHỚP VỚI BACKEND ---

// Dữ liệu một môn học mà sinh viên đã đăng ký
export interface StudentCourse {
  id: number;
  name: string;
  semester: string;
  teacherName: string;
}

// Dữ liệu điểm của sinh viên trong một môn học
export interface MyGrade {
  courseName: string;
  midterm: number | null;
  final: number | null;
  other: number | null;
  total: number | null;
}

// Dữ liệu một bản ghi điểm danh nhận về từ API của Teacher
export interface AttendanceRecord {
  studentId: number;
  studentName: string;
  isPresent: boolean;
  note: string;
  attendanceDate: string;
}

// Dữ liệu điểm danh đã được xử lý để hiển thị cho sinh viên
export interface MyAttendanceStatus {
  attendanceDate: string;
  status: 'Present' | 'Absent';
  note: string;
}

// Dữ liệu lịch học đã được tính toán cho sinh viên
export interface CalculatedScheduleEvent {
  courseId: number;
  courseName: string;
  teacherName: string;
  specificDate: string; // "YYYY-MM-DD"
  dayOfWeek: string;
  startTime: string; // "HH:mm:ss"
  endTime: string;   // "HH:mm:ss"
  location: string;
}

@Injectable({
  providedIn: 'root'
})
export class StudentService {
  private studentBaseUrl = 'https://localhost:7212/api/student';

  constructor(private http: HttpClient) { }
  /**
   * Lấy bảng điểm của sinh viên hiện tại cho một môn học cụ thể.
   * @param courseId ID của môn học
   */
  getMyGrades(courseId: number): Observable<MyGrade> {
    return this.http.get<MyGrade>(`${this.studentBaseUrl}/my-grades/${courseId}`);
  }
  /**
   * Lấy lịch sử điểm danh của một lớp học.
   * Dữ liệu này cần được xử lý ở component để lọc ra trạng thái của sinh viên hiện tại.
   * @param courseId ID của môn học
   */
  getAttendanceHistory(courseId: number): Observable<AttendanceRecord[]> {

    return this.http.get<AttendanceRecord[]>(`${this.studentBaseUrl}/my-attendance/${courseId}`);
  }

  getMyCourses(): Observable<StudentCourse[]> {
    return this.http.get<StudentCourse[]>(`${this.studentBaseUrl}/my-courses`);
  }

  getMySchedule(): Observable<CalculatedScheduleEvent[]> {
    return this.http.get<CalculatedScheduleEvent[]>(`${this.studentBaseUrl}/my-schedule`);
  }

  getCourseAttendanceHistory(courseId: number): Observable<any[]> { // Kiểu 'any' vì backend có thể thay đổi
    return this.http.get<any[]>(`${this.studentBaseUrl}/my-attendance/${courseId}`);
  }
}