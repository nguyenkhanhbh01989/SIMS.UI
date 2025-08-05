import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GradeMonitorComponent } from './grade-monitor.component';

describe('GradeMonitorComponent', () => {
  let component: GradeMonitorComponent;
  let fixture: ComponentFixture<GradeMonitorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GradeMonitorComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GradeMonitorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
