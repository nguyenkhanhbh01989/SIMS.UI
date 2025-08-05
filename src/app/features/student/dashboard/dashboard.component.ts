import { Component, OnInit } from '@angular/core';
import { StudentService } from '../services/student.service';
import { AuthService } from '../../../core/services/auth.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {

  constructor(
    private studentService: StudentService,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  // Helper methods for UI
  getStudentName(): string {
    const user = this.authService.currentUserValue;
    return user ? 'Student' : 'Student';
  }

  refreshDashboard(): void {
    this.loadDashboardData();
    this.showNotification('Dashboard refreshed successfully', 'success');
  }

  loadDashboardData(): void {
    // Load dashboard data from services
    // This method will be called on init and refresh
  }

  // Statistics methods
  getTotalCourses(): number {
    // For now, return a mock value. You can integrate with actual service later
    return 5;
  }

  getAverageGrade(): string {
    // For now, return a mock value. You can integrate with actual service later
    return '3.8';
  }

  getAttendanceRate(): number {
    // For now, return a mock value. You can integrate with actual service later
    return 92;
  }

  getUpcomingClasses(): number {
    // For now, return a mock value. You can integrate with actual service later
    return 3;
  }

  // Recent activities methods
  getRecentActivities(): any[] {
    // For now, return mock data. You can integrate with actual service later
    return [
      {
        type: 'grade',
        icon: 'grade',
        title: 'New grade posted',
        description: 'Mathematics - Midterm Exam: A',
        time: '2 hours ago'
      },
      {
        type: 'attendance',
        icon: 'check_circle',
        title: 'Attendance marked',
        description: 'Physics Lab - Present',
        time: '4 hours ago'
      },
      {
        type: 'schedule',
        icon: 'schedule',
        title: 'Class reminder',
        description: 'Chemistry lecture in 30 minutes',
        time: '6 hours ago'
      }
    ];
  }

  // Today's schedule methods
  getTodayClasses(): any[] {
    // For now, return mock data. You can integrate with actual service later
    return [
      {
        startTime: '09:00',
        duration: '90 min',
        courseName: 'Mathematics',
        location: 'Room 101',
        teacherName: 'Dr. Smith',
        status: 'upcoming',
        statusIcon: 'schedule',
        statusText: 'Upcoming'
      },
      {
        startTime: '11:00',
        duration: '120 min',
        courseName: 'Physics Lab',
        location: 'Lab 205',
        teacherName: 'Prof. Johnson',
        status: 'completed',
        statusIcon: 'check_circle',
        statusText: 'Completed'
      },
      {
        startTime: '14:00',
        duration: '90 min',
        courseName: 'Chemistry',
        location: 'Room 203',
        teacherName: 'Dr. Williams',
        status: 'ongoing',
        statusIcon: 'play_circle',
        statusText: 'Ongoing'
      }
    ];
  }

  // Academic progress methods
  getOverallGPA(): string {
    // For now, return a mock value. You can integrate with actual service later
    return '3.8';
  }

  getGPAPercentage(): number {
    // Convert GPA to percentage (assuming 4.0 scale)
    const gpa = parseFloat(this.getOverallGPA());
    return (gpa / 4.0) * 100;
  }

  getCompletedAssignments(): number {
    // For now, return a mock value. You can integrate with actual service later
    return 15;
  }

  getTotalAssignments(): number {
    // For now, return a mock value. You can integrate with actual service later
    return 20;
  }

  getAssignmentPercentage(): number {
    return (this.getCompletedAssignments() / this.getTotalAssignments()) * 100;
  }

  private showNotification(message: string, panelClass: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: [panelClass]
    });
  }
}
