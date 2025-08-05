// Đường dẫn: src/app/features/teacher/services/teacher.service.ts

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

// --- CÁC INTERFACE MỚI ĐỂ KHỚP VỚI BACKEND ---

// Dữ liệu một môn học của giáo viên
export interface TeacherCourse {
  id: number;
  name: string;
  semester: string;
  studentCount: number; // Giả định backend có trả về trường này
}

// Dữ liệu sinh viên trong một lớp học
export interface StudentInCourse {
  studentId: number;
  fullName: string;
  email: string;
  enrolledAt: string;
}

// Dữ liệu điểm của một sinh viên
export interface StudentGrade {
  studentId: number;
  studentName: string;
  midterm: number | null;
  final: number | null;
  other: number | null;
  total: number | null;
  updatedAt: string;
}

// Dữ liệu để cập nhật điểm
export interface GradeUpdatePayload {
  midterm: number;
  final: number;
  other: number;
  total: number;
}

// Dữ liệu một bản ghi điểm danh để gửi lên
export interface AttendanceEntry {
  studentId: number;
  isPresent: boolean;
  note: string;
}

// Dữ liệu để tạo một phiên điểm danh
export interface AttendancePayload {
  attendanceDate: string; // 'YYYY-MM-DD'
  attendances: AttendanceEntry[];
}

// Dữ liệu một bản ghi điểm danh nhận về
export interface AttendanceRecord {
  studentId: number;
  studentName: string;
  isPresent: boolean;
  note: string;
  attendanceDate: string;
}
// --- INTERFACE MỚI CHO LỊCH HỌC (PHIÊN BẢN 3.0) ---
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
export class TeacherService {
  private baseUrl = 'https://localhost:7212/api/teacher';

  constructor(private http: HttpClient) { }

  // Lấy danh sách các môn học mà giáo viên đang dạy
  getMyCourses(): Observable<TeacherCourse[]> {
    return this.http.get<TeacherCourse[]>(`${this.baseUrl}/courses`);
  }

  // Lấy danh sách sinh viên trong một môn học cụ thể
  getStudentsByCourse(courseId: number): Observable<StudentInCourse[]> {
    return this.http.get<StudentInCourse[]>(`${this.baseUrl}/courses/${courseId}/students`);
  }

  // Lấy bảng điểm của một môn học
  getGradesByCourse(courseId: number): Observable<StudentGrade[]> {
    return this.http.get<StudentGrade[]>(`${this.baseUrl}/courses/${courseId}/grades`);
  }

  // Cập nhật điểm cho một sinh viên trong một môn học
  updateGrade(courseId: number, studentId: number, payload: GradeUpdatePayload): Observable<any> {
    return this.http.put(`${this.baseUrl}/courses/${courseId}/grades/${studentId}`, payload);
  }

  // Lấy lịch sử điểm danh của một môn học, có thể lọc theo ngày
  getAttendanceByCourse(courseId: number, date?: string): Observable<AttendanceRecord[]> {
    let params = new HttpParams();
    if (date) {
      params = params.append('date', date);
    }
    return this.http.get<AttendanceRecord[]>(`${this.baseUrl}/courses/${courseId}/attendance`, { params });
  }

  // Tạo một phiên điểm danh mới
  createAttendanceSession(courseId: number, payload: AttendancePayload): Observable<any> {
    return this.http.post(`${this.baseUrl}/courses/${courseId}/attendance`, payload);
  }
  
  //xem lịch dạy
  getMySchedule(): Observable<CalculatedScheduleEvent[]> {
    return this.http.get<CalculatedScheduleEvent[]>(`${this.baseUrl}/my-schedule`);
  }
}