import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GradeEditDialogComponent } from './grade-edit-dialog.component';

describe('GradeEditDialogComponent', () => {
  let component: GradeEditDialogComponent;
  let fixture: ComponentFixture<GradeEditDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GradeEditDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GradeEditDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
