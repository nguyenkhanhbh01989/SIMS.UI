// Đường dẫn: src/app/features/teacher/components/my-schedule/my-schedule.component.ts

import { Component, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { CalendarEvent, CalendarView } from 'angular-calendar';
import { map, finalize } from 'rxjs/operators';
import { TeacherService, CalculatedScheduleEvent } from '../../services/teacher.service';
import { ScheduleEventDialogComponent } from '../dialogs/schedule-event-dialog/schedule-event-dialog.component';

// Định nghĩa màu sắc cho các sự kiện
const eventColors: any = {
  blue: { primary: '#1e90ff', secondary: '#D1E8FF' },
  red: { primary: '#ad2121', secondary: '#FAE3E3' },
  yellow: { primary: '#e3bc08', secondary: '#FDF1BA' },
  green: { primary: '#28a745', secondary: '#d4edda' },
};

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
  events: CalendarEvent[] = [];

  constructor(
    private teacherService: TeacherService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog // Inject MatDialog
  ) {}

  ngOnInit(): void {
    this.loadSchedule();
  }

  loadSchedule(): void {
    this.isLoading = true;
    this.teacherService.getMySchedule()
      .pipe(
        finalize(() => this.isLoading = false),
        map((apiEvents: CalculatedScheduleEvent[]) => this.transformApiEvents(apiEvents))
      )
      .subscribe({
        next: (calendarEvents) => {
          this.events = calendarEvents;
        },
        error: (err) => {
          this.showNotification('Error loading schedule', 'error');
        }
      });
  }

  // **CẢI TIẾN UI:** Tự động gán màu cho từng môn học
  private transformApiEvents(apiEvents: CalculatedScheduleEvent[]): CalendarEvent[] {
    const courseColorMap = new Map<number, any>();
    const colorKeys = Object.keys(eventColors);
    let colorIndex = 0;

    return apiEvents.map((event: CalculatedScheduleEvent): CalendarEvent => {
      if (!courseColorMap.has(event.courseId)) {
        courseColorMap.set(event.courseId, eventColors[colorKeys[colorIndex % colorKeys.length]]);
        colorIndex++;
      }

      return {
        title: `${event.courseName} - <strong>${event.location}</strong>`,
        start: new Date(`${event.specificDate}T${event.startTime}`),
        end: new Date(`${event.specificDate}T${event.endTime}`),
        color: courseColorMap.get(event.courseId),
        meta: {
          ...event // Lưu lại toàn bộ thông tin gốc để hiển thị trong dialog
        }
      };
    });
  }

  // **CẢI TIẾN UX:** Mở dialog khi click vào sự kiện
  handleEvent(action: string, event: CalendarEvent): void {
    this.dialog.open(ScheduleEventDialogComponent, {
      width: '500px',
      data: event
    });
  }

  setView(view: CalendarView) {
    this.view = view;
  }

  private showNotification(message: string, panelClass: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: [panelClass, 'custom-snackbar']
    });
  }
}