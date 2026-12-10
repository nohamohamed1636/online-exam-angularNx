import { Component,inject,signal, computed,OnInit } from '@angular/core';
import { FormBuilder,  ReactiveFormsModule, Validators,AbstractControl} from '@angular/forms';
import { LucideChevronDown, LucideCircleAlert,LucideLoaderCircle  } from '@lucide/angular';
import { toSignal } from '@angular/core/rxjs-interop';
import { noWhitespaceValidator }from '../../../shared/validations/no-whitespace.validator.validator';
import { ProfileService } from '../../../core/services/profile.service';
import { ChangeEmail } from '../change-email/change-email';
import { TokenService } from '../../../core/services/token';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize, switchMap  } from 'rxjs';
import { UpdateProfileRequest, ProfileErrorResponse  } from '../../../core/models/profile.model';
import { DeleteAccount } from '../delete-account/delete-account';

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule, LucideChevronDown, LucideCircleAlert, ChangeEmail, LucideLoaderCircle, DeleteAccount],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit{

   private readonly fb = inject(FormBuilder);
  private readonly profileService = inject(ProfileService);
  private readonly tokenService = inject(TokenService);

  readonly isCountryDropdownOpen = signal(false);
  readonly submitted = signal(false);
  readonly isLoading = signal(false);
readonly errorMessage = signal<string | null>(null);
readonly isChangeEmailOpen = signal(false);
readonly successMessage = signal<string | null>(null);
readonly isSaving = signal(false);
readonly isDeleteAccountOpen = signal(false);


readonly profileForm = this.fb.nonNullable.group({

  firstName: ['', [
    Validators.required,
    Validators.minLength(2),
    noWhitespaceValidator()
  ]],

  lastName: ['', [
    Validators.required,
    Validators.minLength(2),
    noWhitespaceValidator()
  ]],

  username: [{ value: '', disabled: true }],

  email: ['', [
    Validators.required,
    Validators.email
  ]],

  countryCode: ['+20', Validators.required],

  phone: ['', [
  Validators.pattern(/^0?1[0125][0-9]{8}$/)
]]

});

readonly countryCode = toSignal(
  this.profileForm.controls.countryCode.valueChanges,
  {
    initialValue: this.profileForm.controls.countryCode.value
  }
);

private formatPhone(phone: string): string {

  if (!phone) return '';

  return phone.startsWith('0')
    ? phone
    : `0${phone}`;

}

readonly selectedCountry = computed(() =>
  this.countries.find(
    country => country.code === this.countryCode()
  ) ?? this.countries[0]
);

readonly countries = [
  { name: 'Egypt', code: '+20', flag: 'eg' },
];

toggleCountryDropdown(): void {
  this.isCountryDropdownOpen.update(value => !value);
}
selectCountry(code: string): void {
  this.profileForm.controls.countryCode.setValue(code);

  this.isCountryDropdownOpen.set(false);
}

 // Add Helper Method Here
  hasError(
    controlName: keyof typeof this.profileForm.controls,
    errorName: string
  ): boolean {

    const control = this.profileForm.controls[controlName];

    return control.hasError(errorName) &&
           (control.touched || control.dirty);
  }

  get firstName() {
    return this.profileForm.controls.firstName;
  }
  get lastName() {
    return this.profileForm.controls.lastName;
  }
  get username() {
    return this.profileForm.controls.username;
  }
  
  get email() {
    return this.profileForm.controls.email;
  }

  shouldShowError(control: AbstractControl): boolean {
    return control.invalid &&
      (control.touched || this.submitted());
  }

  loadProfile(): void {

  this.isLoading.set(true);
  this.errorMessage.set(null);

  this.profileService.getProfile().subscribe({

    next: (response) => {

      const user = response.payload.user;

      this.profileForm.patchValue({
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        email: user.email,
        phone: user.phone ?? ''
      });

      this.isLoading.set(false);
    },

    error: () => {

      this.errorMessage.set('Failed to load profile');
      this.isLoading.set(false);

    }

  });

}


ngOnInit(): void {
  this.loadProfile();
}

openChangeEmail(): void {
  this.isChangeEmailOpen.set(true);
}

closeChangeEmail(): void {
  this.isChangeEmailOpen.set(false);
}

onEmailChanged(): void {

  this.errorMessage.set(null);
  this.successMessage.set(null);

  this.profileService.getProfile()
    .subscribe({

      next: (response) => {

        const user = response.payload.user;

        this.profileForm.patchValue({
          email: user.email
        });

        this.tokenService.setUser(user);

        this.successMessage.set(
          'Your email has been changed successfully.'
        );

      },

      error: () => {

        this.errorMessage.set(
          'Email changed, but failed to refresh profile'
        );

      }

    });

}

saveChanges(): void {

  if (this.isSaving() || this.isLoading()) return;

  this.errorMessage.set(null);
  this.successMessage.set(null);

  if (this.profileForm.invalid) {
    this.profileForm.markAllAsTouched();
    return;
  }

  const { firstName, lastName, phone } =
    this.profileForm.getRawValue();

  const body: UpdateProfileRequest = {
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    ...(phone ? { phone: this.formatPhone(phone) } : {})
  };

  this.isSaving.set(true);

  this.profileService.updateProfile(body)
  .pipe(
    switchMap(() => this.profileService.getProfile()),
    finalize(() => this.isSaving.set(false))
  )
    .subscribe({

      next: (response) => {

  const user = response.payload.user;

  this.tokenService.setUser(user);

  this.profileForm.patchValue({
    firstName: user.firstName,
    lastName: user.lastName,
    phone: (user.phone ?? '').replace(/^0/, '')
  });

  this.profileForm.markAsPristine();

  this.successMessage.set(
    'Your profile has been updated successfully.'
  );

},

    error: (error: HttpErrorResponse) => {

  const response = error.error as ProfileErrorResponse;

  if (error.status === 400 && response?.errors?.length) {

    this.handleValidationErrors(response);

  }

  this.errorMessage.set(
    response?.message || 'Failed to update profile'
  );

}

    });

}

private handleValidationErrors(
  response: ProfileErrorResponse
): void {

  response.errors?.forEach(error => {

    const control = this.profileForm.get(error.path);

    if (control) {

      control.setErrors({
        ...control.errors,
        serverError: error.message
      });

      control.markAsTouched();

    }

  });

}

openDeleteAccount(): void {
  this.isDeleteAccountOpen.set(true);
}

closeDeleteAccount(): void {
  this.isDeleteAccountOpen.set(false);
}


}
