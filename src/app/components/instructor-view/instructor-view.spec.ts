import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InstructorView } from './instructor-view';

describe('InstructorView', () => {
  let component: InstructorView;
  let fixture: ComponentFixture<InstructorView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InstructorView]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InstructorView);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
