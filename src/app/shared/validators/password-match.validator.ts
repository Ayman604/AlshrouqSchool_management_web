import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
export function passwordMatchValidator(passwordField: string, confirmField: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const password = control.get(passwordField)?.value; const confirm = control.get(confirmField)?.value;
    return password && confirm && password !== confirm ? { passwordMismatch: true } : null;
  };
}
