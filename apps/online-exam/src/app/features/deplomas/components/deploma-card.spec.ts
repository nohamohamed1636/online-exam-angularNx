import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DeplomaCard } from './deploma-card';

describe('DeplomaCard', () => {
  let component: DeplomaCard;
  let fixture: ComponentFixture<DeplomaCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeplomaCard],
    }).compileComponents();

    fixture = TestBed.createComponent(DeplomaCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
