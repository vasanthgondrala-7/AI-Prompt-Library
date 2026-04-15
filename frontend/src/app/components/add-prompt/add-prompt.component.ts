import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PromptService } from '../../services/prompt.service';
import { Tag } from '../../models/prompt.model';

@Component({
  selector: 'app-add-prompt',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="page">
      <div class="page-header">
        <a routerLink="/prompts" class="back-link">← Back</a>
        <h1>Create <span class="accent">Prompt</span></h1>
        <p class="subtitle">Add a new AI image generation prompt to the library.</p>
      </div>

      <form class="form" [formGroup]="form" (ngSubmit)="submit()">
        <!-- Title -->
        <div class="field" [class.field-error]="isInvalid('title')">
          <label for="title">Title <span class="req">*</span></label>
          <input id="title" type="text" formControlName="title" placeholder="e.g. Neon Cyberpunk Alley" />
          <div class="error" *ngIf="isInvalid('title')">
            <span *ngIf="form.get('title')?.errors?.['required']">Title is required.</span>
            <span *ngIf="form.get('title')?.errors?.['minlength']">Title must be at least 3 characters.</span>
          </div>
        </div>

        <!-- Content -->
        <div class="field" [class.field-error]="isInvalid('content')">
          <label for="content">Prompt Content <span class="req">*</span></label>
          <textarea id="content" formControlName="content" rows="6"
            placeholder="Describe your image in detail. Include style, lighting, mood, camera angle..."></textarea>
          <div class="char-count" [class.warn]="((form.get('content')?.value ?? '').length) < 20">
            {{ (form.get('content')?.value ?? '').length }} chars
            <span *ngIf="((form.get('content')?.value ?? '').length) < 20"> (min 20)</span>
          </div>
          <div class="error" *ngIf="isInvalid('content')">
            <span *ngIf="form.get('content')?.errors?.['required']">Content is required.</span>
            <span *ngIf="form.get('content')?.errors?.['minlength']">Content must be at least 20 characters.</span>
          </div>
        </div>

        <!-- Complexity -->
        <div class="field" [class.field-error]="isInvalid('complexity')">
          <label for="complexity">
            Complexity
            <span class="badge-inline" [ngClass]="getBadgeClass(form.get('complexity')?.value ?? 5)">
              {{ form.get('complexity')?.value }}/10
            </span>
          </label>
          <input id="complexity" type="range" formControlName="complexity" min="1" max="10" class="slider" />
          <div class="slider-labels">
            <span>Simple (1)</span><span>Moderate (5)</span><span>Expert (10)</span>
          </div>
          <div class="error" *ngIf="isInvalid('complexity')">Complexity must be between 1 and 10.</div>
        </div>

        <!-- Tags -->
        <div class="field">
          <label>Tags <span class="optional">(optional)</span></label>
          <div class="tag-picker">
            <button type="button"
              *ngFor="let tag of tags"
              class="tag-btn"
              [class.selected]="selectedTags.has(tag.id)"
              (click)="toggleTag(tag.id)">
              {{ tag.name }}
            </button>
          </div>
        </div>

        <div class="form-actions">
          <div class="server-error" *ngIf="serverError">⚠ {{ serverError }}</div>
          <button type="submit" class="btn-submit" [disabled]="submitting">
            <span *ngIf="!submitting">⬡ Save Prompt</span>
            <span *ngIf="submitting" class="spinner">Saving…</span>
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .page { max-width: 680px; margin: 0 auto; padding: 48px 24px; }
    .page-header { margin-bottom: 36px; }
    .back-link { display: inline-block; color: var(--text2); font-size: 13px; text-decoration: none; margin-bottom: 16px; transition: color 0.2s; }
    .back-link:hover { color: var(--accent); }
    h1 { font-family: var(--font-display); font-size: 32px; font-weight: 800; }
    .accent { color: var(--accent); }
    .subtitle { color: var(--text2); font-size: 14px; margin-top: 6px; }
    .form { display: flex; flex-direction: column; gap: 28px; }
    .field { display: flex; flex-direction: column; gap: 8px; }
    label {
      font-size: 12px; letter-spacing: 0.1em; color: var(--text2);
      display: flex; align-items: center; gap: 10px;
    }
    .req { color: var(--accent); }
    .optional { color: var(--text3); font-size: 11px; }
    input[type="text"], textarea {
      background: var(--surface); border: 1px solid var(--border);
      color: var(--text); padding: 12px 16px; border-radius: var(--radius);
      font-size: 14px; transition: border-color 0.2s;
      resize: vertical;
    }
    input[type="text"]:focus, textarea:focus { border-color: var(--accent); }
    .field-error input[type="text"],
    .field-error textarea { border-color: var(--red); }
    .error { font-size: 12px; color: var(--red); }
    .char-count { font-size: 11px; color: var(--text3); text-align: right; }
    .char-count.warn { color: var(--yellow); }
    /* Slider */
    .slider {
      -webkit-appearance: none; width: 100%; height: 4px;
      background: var(--border); border-radius: 2px; outline: none;
      padding: 0; border: none;
    }
    .slider::-webkit-slider-thumb {
      -webkit-appearance: none; width: 18px; height: 18px;
      border-radius: 50%; background: var(--accent); cursor: pointer;
      box-shadow: 0 0 8px rgba(0,229,255,0.4);
    }
    .slider-labels {
      display: flex; justify-content: space-between;
      font-size: 10px; color: var(--text3);
    }
    .badge-inline {
      font-size: 11px; padding: 2px 8px; border-radius: 20px; font-weight: 700;
    }
    /* Tag picker */
    .tag-picker { display: flex; flex-wrap: wrap; gap: 8px; }
    .tag-btn {
      background: var(--surface); border: 1px solid var(--border);
      color: var(--text2); padding: 6px 14px; border-radius: 20px;
      font-size: 12px; font-family: var(--font-mono);
      cursor: pointer; transition: all 0.2s;
    }
    .tag-btn:hover { border-color: var(--accent2); color: #a78bfa; }
    .tag-btn.selected {
      background: rgba(124,58,237,0.15); border-color: var(--accent2);
      color: #a78bfa;
    }
    /* Submit */
    .form-actions { padding-top: 8px; }
    .server-error {
      color: var(--red); font-size: 13px; margin-bottom: 14px;
      padding: 10px 14px; background: rgba(239,68,68,0.08);
      border-radius: var(--radius); border: 1px solid rgba(239,68,68,0.2);
    }
    .btn-submit {
      width: 100%; padding: 14px;
      background: var(--accent); color: #000;
      font-family: var(--font-display); font-size: 15px; font-weight: 800;
      border-radius: var(--radius2); letter-spacing: 0.05em;
      transition: opacity 0.2s, transform 0.2s;
    }
    .btn-submit:hover:not(:disabled) { opacity: 0.85; transform: translateY(-1px); }
    .btn-submit:disabled { opacity: 0.5; cursor: not-allowed; }
  `]
})
export class AddPromptComponent implements OnInit {
  form = this.fb.group({
    title:      ['', [Validators.required, Validators.minLength(3)]],
    content:    ['', [Validators.required, Validators.minLength(20)]],
    complexity: [5,  [Validators.required, Validators.min(1), Validators.max(10)]],
  });

  tags: Tag[] = [];
  selectedTags = new Set<number>();
  submitting = false;
  serverError = '';

  constructor(
    private fb: FormBuilder,
    private svc: PromptService,
    private router: Router
  ) {}

  ngOnInit() {
    this.svc.getTags().subscribe({ next: t => this.tags = t, error: () => {} });
  }

  isInvalid(field: string) {
    const c = this.form.get(field);
    return c?.invalid && (c?.dirty || c?.touched);
  }

  toggleTag(id: number) {
    if (this.selectedTags.has(id)) this.selectedTags.delete(id);
    else this.selectedTags.add(id);
  }

  getBadgeClass(c: number) {
    if (c <= 3) return 'badge-inline badge-low';
    if (c <= 6) return 'badge-inline badge-medium';
    return 'badge-inline badge-high';
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.submitting = true; this.serverError = '';
    const val = this.form.value;
    this.svc.createPrompt({
      title: val.title!,
      content: val.content!,
      complexity: Number(val.complexity),
      tag_ids: Array.from(this.selectedTags),
    }).subscribe({
      next: p => this.router.navigate(['/prompts', p.id]),
      error: err => {
        this.submitting = false;
        const msg = err?.error?.errors ? Object.values(err.error.errors).join(' ') : 'Failed to create prompt.';
        this.serverError = msg as string;
      }
    });
  }
}
