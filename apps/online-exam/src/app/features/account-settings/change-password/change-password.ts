import { Component,inject,signal,DestroyRef    } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  LucideEye,
  LucideEyeOff,LucideCircleAlert ,LucideLoaderCircle,LucideCircleCheck,
  LucideX 
} from '@lucide/angular';
import { passwordValidator } from '../../../shared/validations/password.validator';
import { passwordMatchValidator } from '../../../shared/validations/password-match.validator';
import { ProfileService } from '../../../core/services/profile.service';

import { ChangePasswordRequest ,ChangePasswordErrorResponse} from '../../../core/models/profile.model';

import { HttpErrorResponse } from '@angular/common/http';

import { finalize } from 'rxjs';

type PasswordField =
  | 'currentPassword'
  | 'newPassword'
  | 'confirmPassword';

@Component({
  selector: 'app-change-password',
  imports: [ReactiveFormsModule,LucideEye,
  LucideEyeOff,LucideCircleAlert,LucideLoaderCircle,LucideCircleCheck,
  LucideX],
  templateUrl: './change-password.html',
  styleUrl: './change-password.css',
})
export class ChangePassword {

   private readonly fb = inject(FormBuilder);
  private readonly profileService = inject(ProfileService);
  private readonly destroyRef = inject(DestroyRef);

  readonly isSaving = signal(false);

readonly errorMessage = signal<string | null>(null);

readonly successMessage = signal<string | null>(null);
private toastTimer?: ReturnType<typeof setTimeout>;
readonly changePasswordForm = this.fb.nonNullable.group({

  currentPassword: ['', [
    Validators.required
  ]],

  newPassword: ['', [
    Validators.required,
    Validators.minLength(8),
    passwordValidator()
  ]],

  confirmPassword: ['', [
    Validators.required
  ]]

}, {
  validators: [
    passwordMatchValidator(
      'newPassword',
      'confirmPassword'
    )
  ]
});

readonly passwordVisibility = signal({
  currentPassword: false,
  newPassword: false,
  confirmPassword: false
});

togglePassword(field: PasswordField): void {

  this.passwordVisibility.update(state => ({
    ...state,
    [field]: !state[field]
  }));

}

hasError(
  field: PasswordField,
  error: string
): boolean {

  const control = this.changePasswordForm.controls[field];

  return control.hasError(error) &&
    (control.touched || control.dirty);

}

updatePassword(): void {

  if (this.isSaving()) return;

  this.errorMessage.set(null);
  this.successMessage.set(null);

  if (this.changePasswordForm.invalid) {

    this.changePasswordForm.markAllAsTouched();
    return;

  }

  const body: ChangePasswordRequest =
    this.changePasswordForm.getRawValue();

  this.isSaving.set(true);

  this.profileService.changePassword(body)
    .pipe(
      finalize(() => this.isSaving.set(false))
    )
    .subscribe({

     next: () => {

  this.showSuccessToast();

  this.changePasswordForm.reset();

  this.passwordVisibility.set({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false
  });

},

      error: (error: HttpErrorResponse) => {

       this.handleApiError(error);

      }

    });

}

private handleApiError(error: HttpErrorResponse): void {

  const response = error.error as ChangePasswordErrorResponse;

  const messages = response?.errors
    ?.flatMap(item => item.messages ?? [])
    .filter(Boolean) ?? [];

  this.errorMessage.set(
    messages.length
      ? messages.join('\n')
      : response?.message || 'Something went wrong'
  );

}

private showSuccessToast(): void {

  this.closeSuccessToast();

  this.successMessage.set(
    'Your password has been updated.'
  );

  this.toastTimer = setTimeout(() => {
    this.successMessage.set(null);
  }, 5000);

}

closeSuccessToast(): void {

  clearTimeout(this.toastTimer);

  this.successMessage.set(null);

}

constructor() {

  this.destroyRef.onDestroy(() => {
    clearTimeout(this.toastTimer);
  });

}

}
