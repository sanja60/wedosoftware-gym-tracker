import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './auth.component.html'
})
export class AuthComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  mode: 'login' | 'register' = 'login';
  error = '';
  submitting = false;

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  submit(): void {
    if (this.form.invalid || this.submitting) {
      this.form.markAllAsTouched();
      this.cdr.detectChanges();
      return;
    }

    this.error = '';
    this.submitting = true;
    this.cdr.detectChanges();

    const { email, password } = this.form.getRawValue();
    const request = this.mode === 'login'
      ? this.auth.login(email, password)
      : this.auth.register(email, password);

    request.subscribe({
      next: () => {
        this.submitting = false;
        this.router.navigateByUrl('/workouts');
        this.cdr.detectChanges();
      },
      error: err => {
        this.submitting = false;
        this.error = err.error || 'Došlo je do greške.';
        this.cdr.detectChanges();
      }
    });
  }

  setMode(mode: 'login' | 'register'): void {
    this.mode = mode;
    this.error = '';
    this.cdr.detectChanges();
  }
}