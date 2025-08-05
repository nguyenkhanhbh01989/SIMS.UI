// Đường dẫn: src/app/features/teacher/components/my-schedule/my-schedule.component.ts

import { Component, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CalendarEvent, CalendarView } from 'angular-calendar';
import { startOfDay, endOfDay, subDays, addDays, endOfMonth, isSameDay, isSameMonth, addHours } from 'date-fns';
import { map } from 'rxjs/operators';
import { TeacherService, CalculatedScheduleEvent } from '../../services/teacher.service';

@Component({
  selector: 'app-my-schedule',
  standalone: false,
  templateUrl: './my-schedule.component.html',
  styleUrls: ['./my-schedule.component.scss']
})
export class MyScheduleComponent implements OnInit {
  isLoading = true;
  
  // Cấu hình cho thư viện lịch
  view: CalendarView = CalendarView.Week; // Chế độ xem mặc định là Tuần
  CalendarView = CalendarView; // Để có thể truy cập từ template
  viewDate: Date = new Date(); // Ngày hiện tại

  // Mảng chứa các sự kiện sẽ hiển thị trên lịch
  events: CalendarEvent[] = [];

  constructor(
    private teacherService: TeacherService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadSchedule();
  }

  loadSchedule(): void {
    this.isLoading = true;
    this.teacherService.getMySchedule().pipe(
      // Chuyển đổi dữ liệu từ API sang định dạng mà thư viện lịch yêu cầu
      map((apiEvents: CalculatedScheduleEvent[]) => {
        return apiEvents.map((event: CalculatedScheduleEvent): CalendarEvent => {
          return {
            title: `${event.courseName} - ${event.location}`,
            // Kết hợp ngày và giờ để tạo đối tượng Date hoàn chỉnh
            start: new Date(`${event.specificDate}T${event.startTime}`),
            end: new Date(`${event.specificDate}T${event.endTime}`),
            color: { primary: '#1e90ff', secondary: '#D1E8FF' }, // Màu sắc tùy chọn
            meta: {
              courseId: event.courseId
            }
          };
        });
      })
    ).subscribe({
      next: (calendarEvents) => {
        this.events = calendarEvents;
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.showNotification('Error loading schedule', 'error');
      }
    });
  }

  // Hàm để thay đổi chế độ xem (Ngày, Tuần, Tháng)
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