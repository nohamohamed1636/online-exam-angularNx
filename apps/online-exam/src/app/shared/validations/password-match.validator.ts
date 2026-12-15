import {
  AbstractControl,
  ValidationErrors,
  ValidatorFn
} from '@angular/forms';

export function passwordMatchValidator(
  passwordField: string,
  confirmField: string
): ValidatorFn {

  return (control: AbstractControl): ValidationErrors | null => {

    const password = control.get(passwordField)?.value;
    const confirmPassword = control.get(confirmField)?.value;

    if (!password || !confirmPassword) {
      return null;
    }

    return password === confirmPassword
      ? null
      : { passwordMismatch: true };

  };

}