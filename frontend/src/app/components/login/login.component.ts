import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page">
      <div class="auth-card animate-in">
        <div class="card-glow"></div>
        <div class="icon">⬡</div>
        <h1>{{ isRegister ? 'Create Account' : 'Welcome Back' }}</h1>
        <p class="sub">{{ isRegister ? 'Register to add prompts' : 'Login to your Prompt Nexus account' }}</p>

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="field" [class.field-error]="isInvalid('username')">
            <label>Username</label>
            <input type="text" formControlName="username" placeholder="your_username" />
            <div class="error" *ngIf="isInvalid('username')">Username is required.</div>
          </div>

          <div class="field" *ngIf="isRegister" [class.field-error]="isInvalid('email')">
            <label>Email <span class="opt">(optional)</span></label>
            <input type="email" formControlName="email" placeholder="you@example.com" />
          </div>

          <div class="field" [class.field-error]="isInvalid('password')">
            <label>Password</label>
            <input type="password" formControlName="password" placeholder="••••••••" />
            <div class="error" *ngIf="isInvalid('password')">
              <span *ngIf="form.get('password')?.errors?.['required']">Password is required.</span>
              <span *ngIf="form.get('password')?.errors?.['minlength']">Min 6 characters.</span>
            </div>
          </div>

          <div class="server-error" *ngIf="serverError">⚠ {{ serverError }}</div>

          <button type="submit" class="btn-submit" [disabled]="loading">
            {{ loading ? 'Loading…' : (isRegister ? 'Create Account' : 'Login') }}
          </button>
        </form>

        <div class="toggle-link">
          {{ isRegister ? 'Already have an account?' : "Don't have an account?" }}
          <button (click)="toggle()">{{ isRegister ? 'Login' : 'Register' }}</button>
        </div>

        <div class="demo-hint">
          <strong>Demo:</strong> admin / admin123
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page {
      min-height: calc(100vh - 64px); display: flex;
      align-items: center; justify-content: center; padding: 24px;
    }
    .auth-card {
      width: 100%; max-width: 400px;
      background: var(--surface); border: 1px solid var(--border);
      border-radius: var(--radius2); padding: 40px 36px;
      position: relative; overflow: hidden;
    }
    .card-glow {
      position: absolute; top: -60px; left: 50%; transform: translateX(-50%);
      width: 200px; height: 200px; border-radius: 50%;
      background: radial-gradient(circle, rgba(0,229,255,0.08) 0%, transparent 70%);
      pointer-events: none;
    }
    .icon { font-size: 36px; color: var(--accent); margin-bottom: 12px; }
    h1 { font-family: var(--font-display); font-size: 24px; font-weight: 800; margin-bottom: 6px; }
    .sub { color: var(--text2); font-size: 13px; margin-bottom: 28px; }
    form { display: flex; flex-direction: column; gap: 18px; }
    .field { display: flex; flex-direction: column; gap: 6px; }
    label { font-size: 11px; letter-spacing: 0.1em; color: var(--text2); }
    .opt { color: var(--text3); }
    input {
      background: var(--bg2); border: 1px solid var(--border);
      color: var(--text); padding: 11px 14px; border-radius: var(--radius);
      font-size: 14px; transition: border-color 0.2s; width: 100%;
    }
    input:focus { border-color: var(--accent); }
    .field-error input { border-color: var(--red); }
    .error { font-size: 12px; color: var(--red); }
    .server-error {
      color: var(--red); font-size: 13px;
      padding: 10px; background: rgba(239,68,68,0.08);
      border-radius: var(--radius); border: 1px solid rgba(239,68,68,0.2);
    }
    .btn-submit {
      width: 100%; padding: 13px;
      background: var(--accent); color: #000;
      font-family: var(--font-display); font-size: 14px; font-weight: 800;
      border-radius: var(--radius2); transition: opacity 0.2s;
    }
    .btn-submit:hover:not(:disabled) { opacity: 0.85; }
    .btn-submit:disabled { opacity: 0.5; cursor: not-allowed; }
    .toggle-link {
      text-align: center; margin-top: 20px;
      font-size: 13px; color: var(--text2);
    }
    .toggle-link button {
      background: none; color: var(--accent); font-size: 13px;
      font-family: var(--font-mono); text-decoration: underline;
      margin-left: 4px;
    }
    .demo-hint {
      margin-top: 16px; padding: 10px 14px;
      background: rgba(0,229,255,0.05); border: 1px solid rgba(0,229,255,0.1);
      border-radius: var(--radius); font-size: 12px; color: var(--text3);
      text-align: center;
    }
    .demo-hint strong { color: var(--accent); }
  `]
})
export class LoginComponent {
  isRegister = false;
  loading = false;
  serverError = '';

  form = this.fb.group({
    username: ['', Validators.required],
    email:    [''],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  isInvalid(f: string) {
    const c = this.form.get(f);
    return c?.invalid && (c?.dirty || c?.touched);
  }

  toggle() {
    this.isRegister = !this.isRegister;
    this.serverError = '';
    this.form.reset();
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true; this.serverError = '';
    const { username, password, email } = this.form.value;
    const obs = this.isRegister
      ? this.auth.register(username!, password!, email || '')
      : this.auth.login(username!, password!);
    obs.subscribe({
      next: () => {
        const ret = this.route.snapshot.queryParams['returnUrl'] || '/prompts';
        this.router.navigateByUrl(ret);
      },
      error: err => {
        this.loading = false;
        this.serverError = err?.error?.error || 'Authentication failed.';
      }
    });
  }
}
