// Đường dẫn: src/app/layout/main-layout/main-layout.component.ts

import { Component, OnInit, OnDestroy } from '@angular/core';
import { AuthService, User } from '../../core/services/auth.service';
import { Subscription } from 'rxjs';
import { SocialAuthService } from '@abacritt/angularx-social-login';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-main-layout',
  standalone: false,
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.scss']
})
export class MainLayoutComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  private userSubscription: Subscription | undefined;
  currentPageTitle: string = 'Dashboard';

  // Danh sách các mục menu cho từng vai trò
  navItems = {
    Admin: [
      { name: 'Dashboard', route: '/admin/dashboard', icon: 'dashboard' },
      { name: 'User Management', route: '/admin/users', icon: 'people' },
      { name: 'Course Management', route: '/admin/courses', icon: 'school' },
      { name: 'Enrollment Management', route: '/admin/enrollments', icon: 'assignment' },
      { name: 'Schedule Management', route: '/admin/schedules', icon: 'calendar_today' },
      { name: 'Monitoring', route: '/admin/monitoring', icon: 'analytics' }
    ],
    Teacher: [
      { name: 'Dashboard', route: '/teacher/dashboard', icon: 'dashboard' },
      { name: 'My Courses', route: '/teacher/my-courses', icon: 'book' },
      { name: 'My Schedule', route: '/teacher/schedule', icon: 'calendar_today' }
    ],
    Student: [
      { name: 'Dashboard', route: '/student/dashboard', icon: 'dashboard' },
      { name: 'My Courses', route: '/student/my-courses', icon: 'book' },
      { name: 'My Schedule', route: '/student/schedule', icon: 'calendar_today' },
      { name: 'My Attendance', route: '/student/attendance', icon: 'checklist' },
      { name: 'My Grades', route: '/student/grades', icon: 'grade' }
    ]
  };

  constructor(
    private authService: AuthService,
    private socialAuthService: SocialAuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.userSubscription = this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });

    // Listen to route changes to update page title
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.updateCurrentPageTitle();
    });
  }

  ngOnDestroy(): void {
    if (this.userSubscription) {
      this.userSubscription.unsubscribe();
    }
  }

  get currentNavItems(): { name: string, route: string, icon: string }[] {
    if (this.currentUser && this.currentUser.role) {
      return this.navItems[this.currentUser.role as keyof typeof this.navItems] || [];
    }
    return [];
  }

  get userRoleDisplay(): string {
    if (this.currentUser && this.currentUser.role) {
      return this.currentUser.role.charAt(0).toUpperCase() + this.currentUser.role.slice(1);
    }
    return 'User';
  }

  getCurrentPageTitle(): string {
    return this.currentPageTitle;
  }

  private updateCurrentPageTitle(): void {
    const url = this.router.url;
    const currentItem = this.currentNavItems.find(item => item.route === url);
    this.currentPageTitle = currentItem ? currentItem.name : 'Dashboard';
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