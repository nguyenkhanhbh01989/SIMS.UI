// Đường dẫn: src/app/layout/main-layout/main-layout.component.ts

import { Component, OnInit, OnDestroy } from '@angular/core';
import { AuthService, User } from '../../core/services/auth.service';
import { Subscription } from 'rxjs';
import { SocialAuthService } from '@abacritt/angularx-social-login';

@Component({
  selector: 'app-main-layout',
  standalone: false,
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.scss']
})
export class MainLayoutComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  private userSubscription: Subscription | undefined;

  // Danh sách các mục menu cho từng vai trò
  navItems = {
    Admin: [
      { name: 'User Management', route: '/admin/users' },
      { name: 'Course Management', route: '/admin/courses' },
      { name: 'Enrollment Management', route: '/admin/enrollments' },
      { name: 'Schedule Management', route: '/admin/schedules' },
      { name: 'Monitoring', route: '/admin/monitoring' }
    ],
    Teacher: [
      { name: 'My Courses', route: '/teacher/my-courses' },
      { name: 'My Schedule', route: '/teacher/schedule' }
    ],
    Student: [
      { name: 'My Courses', route: '/student/my-courses' },
      { name: 'My Schedule', route: '/student/schedule' }
      //{ name: 'My Grades', route: '/student/grades' },
    ]
  };

  constructor(
    private authService: AuthService,
    private socialAuthService: SocialAuthService
  ) {}

  ngOnInit(): void {
    this.userSubscription = this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  ngOnDestroy(): void {
    if (this.userSubscription) {
      this.userSubscription.unsubscribe();
    }
  }

  get currentNavItems(): { name: string, route: string }[] {
    if (this.currentUser && this.currentUser.role) {
      return this.navItems[this.currentUser.role as keyof typeof this.navItems] || [];
    }
    return [];
  }

  logout(): void {
    this.socialAuthService.signOut().then(() => {
      this.authService.logout();
    }).catch(error => {
      console.error('Google Sign-Out error', error);
      this.authService.logout();
    });
  }
}