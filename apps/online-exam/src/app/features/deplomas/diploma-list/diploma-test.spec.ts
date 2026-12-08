import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DiplomaTest } from './diploma-test';

describe('DiplomaTest', () => {
  let component: DiplomaTest;
  let fixture: ComponentFixture<DiplomaTest>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DiplomaTest],
    }).compileComponents();

    fixture = TestBed.createComponent(DiplomaTest);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
