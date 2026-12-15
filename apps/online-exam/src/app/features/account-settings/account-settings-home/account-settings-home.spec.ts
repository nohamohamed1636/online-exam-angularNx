import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AccountSettingsHome } from './account-settings-home';

describe('AccountSettingsHome', () => {
  let component: AccountSettingsHome;
  let fixture: ComponentFixture<AccountSettingsHome>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccountSettingsHome],
    }).compileComponents();

    fixture = TestBed.createComponent(AccountSettingsHome);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
