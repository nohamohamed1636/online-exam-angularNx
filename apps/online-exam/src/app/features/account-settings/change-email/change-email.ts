import { Component,output,signal,inject, ViewChildren,
  QueryList,
  ElementRef,
  computed,DestroyRef  } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ProfileService } from '../../../core/services/profile.service';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize,interval, Subscription, take } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-change-email',
  imports: [ReactiveFormsModule],
  templateUrl: './change-email.html',
  styleUrl: './change-email.css',
})
export class ChangeEmail { @ViewChildren('otpInput') otpInputs!: QueryList<ElementRef<HTMLInputElement>>;

  private readonly fb = inject(FormBuilder);
  private readonly profileService = inject(ProfileService);
  private readonly destroyRef = inject(DestroyRef);

readonly closed = output<void>();
readonly currentStep = signal<1 | 2>(1);
readonly isLoading = signal(false);
readonly errorMessage = signal<string | null>(null);
private countdownSubscription?: Subscription;
readonly emailChanged = output<void>();
readonly resendSeconds = signal(60);

readonly canResend = computed(() =>
  this.resendSeconds() === 0
);

readonly emailForm = this.fb.nonNullable.group({
  email: ['', [
    Validators.required,
    Validators.email
  ]]
});

readonly otpCode = computed(() =>
  this.otpDigits().join('')
);

readonly isOtpValid = computed(() =>
  /^\d{6}$/.test(this.otpCode())
);

closeModal(): void {
  this.closed.emit();
}

onOtpInput(event: Event, index: number): void {

  const input = event.target as HTMLInputElement;

  const value = input.value.replace(/\D/g, '').slice(0, 1);

  input.value = value;

  this.otpDigits.update(digits => {

    const updated = [...digits];

    updated[index] = value;

    return updated;

  });

  if (value && index < 5) {
    this.otpInputs.get(index + 1)?.nativeElement.focus();
  }

}

nextStep(): void {

  if (this.isLoading()) return;

  this.errorMessage.set(null);

  if (this.emailForm.invalid) {
    this.emailForm.markAllAsTouched();
    return;
  }

  this.isLoading.set(true);

  const body = {
    newEmail: this.emailForm.controls.email.value
  };

  this.profileService.requestChangeEmail(body)
    .pipe(
      finalize(() => this.isLoading.set(false))
    )
    .subscribe({

      next: (response) => {

        if (response.status) {
          this.currentStep.set(2);
          this.startCountdown();
        } else {
          this.errorMessage.set(response.message);
        }

      },

      error: (error: HttpErrorResponse) => {

        this.errorMessage.set(
          error.error?.message ||
          'Failed to send verification code'
        );

      }

    });

}

readonly otpDigits = signal<string[]>(
  Array(6).fill('')
);

editEmail(): void {

  this.countdownSubscription?.unsubscribe();

  this.currentStep.set(1);

  this.otpDigits.set(Array(6).fill(''));

  this.errorMessage.set(null);

}

onOtpKeyDown(event: KeyboardEvent, index: number): void {

  if (
    event.key === 'Backspace' &&
    !this.otpDigits()[index] &&
    index > 0
  ) {
    this.otpInputs.get(index - 1)?.nativeElement.focus();
  }

}

onOtpPaste(event: ClipboardEvent): void {

  event.preventDefault();

  const code = event.clipboardData
    ?.getData('text')
    .replace(/\D/g, '')
    .slice(0, 6) ?? '';

  if (!code) return;

  const digits = Array.from(
    { length: 6 },
    (_, index) => code[index] ?? ''
  );

  this.otpDigits.set(digits);

  const focusIndex = Math.min(code.length, 5);

  this.otpInputs.get(focusIndex)
    ?.nativeElement.focus();

}

startCountdown(): void {

  this.countdownSubscription?.unsubscribe();

  this.resendSeconds.set(60);

  this.countdownSubscription = interval(1000)
    .pipe(
      take(60),
      takeUntilDestroyed(this.destroyRef)
    )
    .subscribe(() => {

      this.resendSeconds.update(seconds => seconds - 1);

    });

}

resendOtp(): void {

  if (!this.canResend() || this.isLoading()) return;

  this.errorMessage.set(null);
  this.isLoading.set(true);

  const body = {
    newEmail: this.emailForm.controls.email.value
  };

  this.profileService.requestChangeEmail(body)
    .pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.isLoading.set(false))
    )
    .subscribe({

      next: (response) => {

        if (response.status) {

          this.otpDigits.set(Array(6).fill(''));

          this.startCountdown();

        } else {

          this.errorMessage.set(response.message);

        }

      },

      error: (error: HttpErrorResponse) => {

        this.errorMessage.set(
          error.error?.message ||
          'Failed to resend verification code'
        );

      }

    });

}

verifyOtp(): void {

  if (!this.isOtpValid() || this.isLoading()) return;

  this.errorMessage.set(null);
  this.isLoading.set(true);

  const body = {
    code: this.otpCode()
  };

  this.profileService.confirmChangeEmail(body)
    .pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.isLoading.set(false))
    )
    .subscribe({

     next: (response) => {

  this.countdownSubscription?.unsubscribe();

  this.emailChanged.emit();

  this.closeModal();

},

      error: (error: HttpErrorResponse) => {

        this.errorMessage.set(
          error.error?.message ||
          'Failed to verify code'
        );

      }

    });

}
}
