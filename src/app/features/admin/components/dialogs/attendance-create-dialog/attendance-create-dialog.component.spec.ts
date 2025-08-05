import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttendanceCreateDialogComponent } from './attendance-create-dialog.component';

describe('AttendanceCreateDialogComponent', () => {
  let component: AttendanceCreateDialogComponent;
  let fixture: ComponentFixture<AttendanceCreateDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AttendanceCreateDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AttendanceCreateDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
