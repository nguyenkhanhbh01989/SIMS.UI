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
import { debounceTime, distinctUntilChanged, startWith, switchMap } from 'rxjs/operators';
import { merge } from 'rxjs';

@Component({
  selector: 'app-user-management',
  standalone: false,
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss']
})
export class UserManagementComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['id', 'fullName', 'email', 'role', 'isActive', 'actions'];
  dataSource = new MatTableDataSource<UserProfile>();

  // Thêm các FormControl để lọc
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
    // Không tải dữ liệu ở đây nữa, sẽ tải trong ngAfterViewInit
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    // Lắng nghe sự thay đổi của cả hai bộ lọc
    merge(this.roleFilter.valueChanges, this.searchFilter.valueChanges.pipe(debounceTime(300)))
      .pipe(
        startWith({}), // Kích hoạt lần đầu
        distinctUntilChanged(),
        switchMap(() => {
          const role = this.roleFilter.value === 'All' ? undefined : this.roleFilter.value;
          return this.adminService.getUsers(role ?? undefined);
        })
      )
      .subscribe({
        next: (data) => {
          this.dataSource.data = data;
          // Áp dụng bộ lọc tìm kiếm phía client sau khi đã có dữ liệu
          this.applyClientSideFilter();
        },
        error: (err) => this.showNotification('Error loading users', 'error')
      });
  }

  // Hàm này sẽ được gọi lại mỗi khi dữ liệu từ server thay đổi
  applyClientSideFilter(): void {
    const filterValue = this.searchFilter.value || '';
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  // Mở dialog để thêm hoặc chỉnh sửa người dùng
  openUserDialog(user?: UserProfile): void {
    const dialogRef = this.dialog.open(UserDialogComponent, {
      width: '450px',
      data: user ? { userId: user.id } : null, // Chỉ truyền userId nếu là chế độ sửa
      disableClose: true // Ngăn đóng dialog khi click bên ngoài
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // Kích hoạt lại việc tải dữ liệu bằng cách thay đổi giá trị của một bộ lọc
        this.roleFilter.setValue(this.roleFilter.value);
      }
    });
  }

  // Thay đổi trạng thái active/inactive của người dùng
  toggleUserStatus(user: UserProfile): void {
    this.adminService.toggleUserStatus(user.id).subscribe({
      next: () => {
        this.showNotification(`User ${user.fullName || user.email} status updated`, 'success');
        // Kích hoạt lại việc tải dữ liệu
        this.roleFilter.setValue(this.roleFilter.value);
      },
      error: (err) => this.showNotification('Error updating status', 'error')
    });
  }

  private showNotification(message: string, panelClass: 'success' | 'error'): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: [panelClass]
    });
  }
}