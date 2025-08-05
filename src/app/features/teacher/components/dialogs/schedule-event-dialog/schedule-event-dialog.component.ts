// Đường dẫn: src/app/features/teacher/components/dialogs/schedule-event-dialog/schedule-event-dialog.component.ts

import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { CalendarEvent } from 'angular-calendar';

@Component({
  selector: 'app-schedule-event-dialog',
  standalone: false,
  templateUrl: './schedule-event-dialog.component.html',
  styleUrls: ['./schedule-event-dialog.component.scss']
})
export class ScheduleEventDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ScheduleEventDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public event: CalendarEvent
  ) {}

  onClose(): void {
    this.dialogRef.close();
  }
}