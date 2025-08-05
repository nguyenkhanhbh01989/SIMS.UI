// Đường dẫn: src/app/features/admin/components/user-management/user-management.component.ts

import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdminService, UserProfile } from '../../services/admin.service';
import { UserDialogComponent } from '../dialogs/user-dialog/user-dialog.component';
import { FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged, startWith, switchMap, finalize, catchError } from 'rxjs/operators';
import { merge, of } from 'rxjs';

@Component({
  selector: 'app-user-management',
  standalone: false,
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss']
})
export class UserManagementComponent implements OnInit, AfterViewInit {
  // **CẢI TIẾN UI:** Cập nhật lại các cột
  displayedColumns: string[] = ['user', 'role', 'status', 'actions'];
  dataSource = new MatTableDataSource<UserProfile>();
  isLoading = true;

  // FormControl cho các bộ lọc
  roleFilter = new FormControl('All');
  searchFilter = new FormControl('');

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private adminService: AdminService,
    public dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    // Logic sẽ được xử lý trong ngAfterViewInit
  }

  ngAfterViewInit(): void {
    // Gán sort trước, paginator sẽ được gán sau khi có dữ liệu
    this.dataSource.sort = this.sort;

    // Lắng nghe sự thay đổi của bộ lọc vai trò
    this.roleFilter.valueChanges.pipe(
      startWith('All'), // Kích hoạt lần đầu
      switchMap(role => {
        this.isLoading = true;
        const roleQuery = role === 'All' ? undefined : role;
        return this.adminService.getUsers(roleQuery ?? undefined).pipe(
          // **CẢI TIẾN UX:** Đảm bảo spinner luôn tắt
          finalize(() => this.isLoading = false),
          catchError(() => {
            this.showNotification('Error loading users', 'error');
            return of([]); // Trả về mảng rỗng nếu có lỗi
          })
        );
      })
    ).subscribe(data => {
      this.dataSource.data = data;
      this.dataSource.paginator = this.paginator;
      // Áp dụng lại bộ lọc tìm kiếm phía client
      this.applyClientSideFilter();
    });

    // Lắng nghe sự thay đổi của ô tìm kiếm
    this.searchFilter.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(() => {
      this.applyClientSideFilter();
    });
  }

  applyClientSideFilter(): void {
    const filterValue = this.searchFilter.value || '';
    this.dataSource.filter = filterValue.trim().toLowerCase();
    
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }
  
  openUserDialog(user?: UserProfile): void {
    const dialogRef = this.dialog.open(UserDialogComponent, {
      width: '450px',
      data: user ? { userId: user.id } : null,
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // Tải lại dữ liệu
        this.roleFilter.setValue(this.roleFilter.value);
      }
    });
  }

  toggleUserStatus(user: UserProfile): void {
    this.adminService.toggleUserStatus(user.id).subscribe({
      next: () => {
        this.showNotification(`User ${user.fullName || user.email} status updated`, 'success');
        this.roleFilter.setValue(this.roleFilter.value);
      },
      error: (err) => this.showNotification('Error updating status', 'error')
    });
  }
  
  getAvatarText(name: string | null): string {
    if (!name || name.trim() === 'N/A' || name.trim() === '') {
      return '?';
    }
    const nameParts = name.trim().split(' ');
    const firstInitial = nameParts[0] ? nameParts[0][0] : '';
    const lastInitial = nameParts.length > 1 ? nameParts[nameParts.length - 1][0] : '';
    return (firstInitial + lastInitial).toUpperCase();
  }

  private showNotification(message: string, panelClass: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: [panelClass, 'custom-snackbar']
    });
  }
}