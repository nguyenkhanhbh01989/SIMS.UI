// Đường dẫn: src/app/features/student/components/my-schedule/my-schedule.component.ts

import { Component, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CalendarEvent, CalendarView } from 'angular-calendar';
import { startOfDay } from 'date-fns';
import { forkJoin, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { StudentService, CalculatedScheduleEvent, StudentCourse } from '../../services/student.service';
import { AuthService } from '../../../../core/services/auth.service';

// Thêm trạng thái vào sự kiện lịch
interface EnrichedCalendarEvent extends CalendarEvent {
  meta: {
    status: 'Attended' | 'Absent' | 'Upcoming';
    location: string;
    teacherName: string;
  };
}

@Component({
  selector: 'app-my-schedule',
  standalone: false,
  templateUrl: './my-schedule.component.html',
  styleUrls: ['./my-schedule.component.scss']
})
export class MyScheduleComponent implements OnInit {
  isLoading = true;
  view: CalendarView = CalendarView.Week;
  CalendarView = CalendarView;
  viewDate: Date = new Date();
  events: EnrichedCalendarEvent[] = [];

  constructor(
    private studentService: StudentService,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadEnrichedSchedule();
  }

  loadEnrichedSchedule(): void {
    this.isLoading = true;
    const studentId = this.authService.currentUserValue?.id;
    if (!studentId) {
        this.showNotification('Cannot verify user.', 'error');
        this.isLoading = false;
        return;
    }

    // Luồng xử lý dữ liệu phức tạp
    this.studentService.getMySchedule().pipe(
      switchMap((scheduleEvents: CalculatedScheduleEvent[]) => {
        if (scheduleEvents.length === 0) {
          return of([]); // Nếu không có lịch học, trả về mảng rỗng
        }
        // Lấy danh sách các môn học để có courseId
        return this.studentService.getMyCourses().pipe(
          switchMap((courses: StudentCourse[]) => {
            // Tạo một mảng các lời gọi API để lấy lịch sử điểm danh cho từng môn
            const attendanceRequests = courses.map(course =>
              this.studentService.getCourseAttendanceHistory(course.id)
            );
            // Gọi tất cả các API điểm danh song song
            return forkJoin(attendanceRequests).pipe(
              map((attendanceResults: any[][]) => {
                // Hợp nhất tất cả các kết quả điểm danh thành một mảng duy nhất
                const allAttendanceRecords = attendanceResults.flat();
                // Tạo một Map để tra cứu điểm danh nhanh chóng
                const attendanceMap = new Map<string, any>();
                allAttendanceRecords.forEach(rec => {
                    const dateKey = new Date(rec.attendanceDate).toISOString().split('T')[0];
                    attendanceMap.set(`${rec.courseId}-${dateKey}`, rec);
                });

                // Xử lý và hợp nhất dữ liệu
                return this.mergeScheduleAndAttendance(scheduleEvents, attendanceMap, +studentId);
              })
            );
          })
        );
      })
    ).subscribe({
      next: (enrichedEvents) => {
        this.events = enrichedEvents;
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.showNotification('Error loading schedule data', 'error');
      }
    });
  }

  // Helper methods for UI
  loadSchedule(): void {
    this.loadEnrichedSchedule();
  }

  getTotalClasses(): number {
    return this.events.length;
  }

  getAttendedClasses(): number {
    return this.events.filter(event => event.meta?.status === 'Attended').length;
  }

  getUpcomingClasses(): number {
    return this.events.filter(event => event.meta?.status === 'Upcoming').length;
  }

  private mergeScheduleAndAttendance(
    scheduleEvents: CalculatedScheduleEvent[],
    attendanceMap: Map<string, any>,
    studentId: number
  ): EnrichedCalendarEvent[] {
    const today = startOfDay(new Date());

    return scheduleEvents.map((event): EnrichedCalendarEvent => {
      const eventDate = startOfDay(new Date(event.specificDate));
      let status: 'Attended' | 'Absent' | 'Upcoming' = 'Upcoming';
      
      // Chỉ xác định trạng thái điểm danh cho các ngày trong quá khứ hoặc hôm nay
      if (eventDate <= today) {
        const attendanceKey = `${event.courseId}-${event.specificDate}`;
        const attendanceRecord = attendanceMap.get(attendanceKey);
        
        if (attendanceRecord && attendanceRecord.studentId === studentId) {
            status = attendanceRecord.isPresent ? 'Attended' : 'Absent';
        } else {
            // Nếu không có bản ghi điểm danh cho ngày đã qua, coi như vắng mặt
            status = 'Absent';
        }
      }

      return {
        title: `${event.courseName}`,
        start: new Date(`${event.specificDate}T${event.startTime}`),
        end: new Date(`${event.specificDate}T${event.endTime}`),
        cssClass: `cal-event-${status.toLowerCase()}`, // Thêm class CSS động
        meta: {
          status: status,
          location: event.location,
          teacherName: event.teacherName
        }
      };
    });
  }

  setView(view: CalendarView) {
    this.view = view;
  }

  private showNotification(message: string, panelClass: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: [panelClass]
    });
  }
}