// Đường dẫn: src/app/features/admin/services/admin.service.ts

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

// --- INTERFACES CHO QUẢN LÝ NGƯỜI DÙNG ---
export interface UserProfile {
  id: string;
  email: string;
  role: string;
  fullName: string | null;
  gender: boolean | null;
  phoneNumber: string | null;
  dateOfBirth: string | null;
  department: string | null;
  isActive: boolean;
}
export interface NewUserPayload {
  email: string;
  role: string;
}
export interface UpdateUserProfilePayload {
  fullName: string;
  gender: boolean;
  phoneNumber: string;
  dateOfBirth: string;
  department: string;
}

// --- INTERFACES CHO QUẢN LÝ MÔN HỌC ---
export interface Course {
  id: number;
  name: string;
  semester: string;
  teacherId: number;
  teacherName: string;
  startDate: string;
  endDate: string;
  createdAt: string;
}
export interface CoursePayload {
  name: string;
  semester: string;
  teacherId: number;
  startDate: string;
  endDate: string;
}

// --- INTERFACES CHO QUẢN LÝ GHI DANH ---
export interface Enrollment {
  courseId: number;
  courseName: string;
  studentId: number;
  studentName: string;
  studentEmail: string;
  enrolledAt: string;
}
export interface EnrollmentPayload {
  courseId: number;
  studentId: number;
}

// --- INTERFACES CHO QUẢN LÝ LỊCH HỌC ---
export interface ScheduleView {
  id: number;
  courseId: number;
  courseName: string;
  teacherId: number;
  teacherName: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  location: string;
}
export interface ScheduleCreatePayload {
  courseId: number;
  dayOfWeek: number;
  slotNumber: number;
  location: string;
}
export interface ScheduleUpdatePayload {
  dayOfWeek: number;
  slotNumber: number;
  location: string;
}

// --- INTERFACES CHO CHỨC NĂNG GIÁM SÁT ---
export interface StudentInCourse {
  studentId: number;
  fullName: string;
  email: string;
  enrolledAt: string;
}
export interface StudentGrade {
  studentId: number;
  studentName: string;
  midterm: number | null;
  final: number | null;
  other: number | null;
  total: number | null;
  updatedAt: string;
}
export interface GradeUpdatePayload {
  midterm: number;
  final: number;
  other: number;
  total: number;
}
export interface AttendanceEntry {
  studentId: number;
  isPresent: boolean;
  note: string;
}
export interface AttendancePayload {
  attendanceDate: string; // 'YYYY-MM-DD'
  attendances: AttendanceEntry[];
}
export interface AttendanceRecord {
  studentId: number;
  studentName: string;
  isPresent: boolean;
  note: string;
  attendanceDate: string;
}


@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private baseUrl = 'https://localhost:7212/api';

  constructor(private http: HttpClient) { }

  // --- QUẢN LÝ NGƯỜI DÙNG ---
  getUsers(role?: string): Observable<UserProfile[]> {
    let params = new HttpParams();
    if (role) {
      params = params.append('role', role);
    }
    return this.http.get<UserProfile[]>(`${this.baseUrl}/admin/users`, { params });
  }
  getUserById(userId: string): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.baseUrl}/admin/users/${userId}`);
  }
  addUser(payload: NewUserPayload): Observable<UserProfile> {
    return this.http.post<UserProfile>(`${this.baseUrl}/admin/users`, payload);
  }
  updateUserProfile(userId: string, payload: UpdateUserProfilePayload): Observable<UserProfile> {
    return this.http.put<UserProfile>(`${this.baseUrl}/admin/users/${userId}`, payload);
  }
  toggleUserStatus(userId: string): Observable<any> {
    return this.http.patch(`${this.baseUrl}/admin/users/${userId}/toggle-status`, {});
  }

  // --- QUẢN LÝ MÔN HỌC ---
  getCourses(): Observable<Course[]> {
    return this.http.get<Course[]>(`${this.baseUrl}/courses`);
  }
  getCourseById(id: number): Observable<Course> {
    return this.http.get<Course>(`${this.baseUrl}/courses/${id}`);
  }
  addCourse(payload: CoursePayload): Observable<Course> {
    return this.http.post<Course>(`${this.baseUrl}/courses`, payload);
  }
  updateCourse(id: number, payload: CoursePayload): Observable<any> {
    return this.http.put(`${this.baseUrl}/courses/${id}`, payload);
  }
  deleteCourse(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/courses/${id}`);
  }

  // --- QUẢN LÝ GHI DANH ---
  getEnrollments(): Observable<Enrollment[]> {
    return this.http.get<Enrollment[]>(`${this.baseUrl}/enrollments`);
  }
  getEnrollmentsByCourseId(courseId: number): Observable<Enrollment[]> {
    return this.http.get<Enrollment[]>(`${this.baseUrl}/enrollments/course/${courseId}`);
  }
  addEnrollment(payload: EnrollmentPayload): Observable<any> {
    return this.http.post(`${this.baseUrl}/enrollments`, payload);
  }
  deleteEnrollment(courseId: number, studentId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/enrollments/course/${courseId}/student/${studentId}`);
  }
  
  // --- QUẢN LÝ LỊCH HỌC ---
  getSchedules(): Observable<ScheduleView[]> {
    return this.http.get<ScheduleView[]>(`${this.baseUrl}/schedules`);
  }
  addSchedule(payload: ScheduleCreatePayload): Observable<ScheduleView> {
    return this.http.post<ScheduleView>(`${this.baseUrl}/schedules`, payload);
  }
  updateSchedule(id: number, payload: ScheduleUpdatePayload): Observable<ScheduleView> {
    return this.http.put<ScheduleView>(`${this.baseUrl}/schedules/${id}`, payload);
  }
  deleteSchedule(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/schedules/${id}`);
  }

  // --- CHỨC NĂNG GIÁM SÁT ---
  getStudentsByCourse(courseId: number): Observable<StudentInCourse[]> {
    return this.http.get<StudentInCourse[]>(`${this.baseUrl}/teacher/courses/${courseId}/students`);
  }
  getGradesByCourse(courseId: number): Observable<StudentGrade[]> {
    return this.http.get<StudentGrade[]>(`${this.baseUrl}/teacher/courses/${courseId}/grades`);
  }
  updateGrade(courseId: number, studentId: number, payload: GradeUpdatePayload): Observable<any> {
    return this.http.put(`${this.baseUrl}/teacher/courses/${courseId}/grades/${studentId}`, payload);
  }
  getAttendanceByCourse(courseId: number, date?: string): Observable<AttendanceRecord[]> {
    let params = new HttpParams();
    if (date) {
      params = params.append('date', date);
    }
    return this.http.get<AttendanceRecord[]>(`${this.baseUrl}/teacher/courses/${courseId}/attendance`, { params });
  }
  createAttendanceSession(courseId: number, payload: AttendancePayload): Observable<any> {
    return this.http.post(`${this.baseUrl}/teacher/courses/${courseId}/attendance`, payload);
  }
}