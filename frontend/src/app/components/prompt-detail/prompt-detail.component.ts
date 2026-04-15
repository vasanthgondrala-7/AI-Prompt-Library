import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PromptService } from '../../services/prompt.service';
import { Prompt } from '../../models/prompt.model';

@Component({
  selector: 'app-prompt-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page">
      <a routerLink="/prompts" class="back-link">← Back to Library</a>

      <div *ngIf="loading" class="skeleton-detail"></div>
      <div *ngIf="error" class="error-msg">⚠ {{ error }}</div>

      <article *ngIf="prompt && !loading" class="detail animate-in">
        <div class="detail-header">
          <div class="meta-row">
            <span class="badge" [ngClass]="getBadgeClass(prompt.complexity)">
              Complexity {{ prompt.complexity }}/10
            </span>
            <span class="view-pill">
              <span class="view-dot"></span>
              {{ prompt.view_count }} view{{ prompt.view_count !== 1 ? 's' : '' }}
            </span>
            <span class="date-tag">{{ prompt.created_at | date:'MMMM d, y · HH:mm' }}</span>
          </div>
          <h1>{{ prompt.title }}</h1>
          <div class="tags" *ngIf="prompt.tags.length">
            <span class="pill" *ngFor="let t of prompt.tags">{{ t.name }}</span>
          </div>
        </div>

        <div class="complexity-bar">
          <div class="bar-fill" [style.width.%]="prompt.complexity * 10" [ngClass]="getBarClass(prompt.complexity)"></div>
        </div>

        <div class="content-box">
          <div class="content-label">PROMPT CONTENT</div>
          <p class="content-text">{{ prompt.content }}</p>
          <button class="copy-btn" (click)="copy(prompt.content)" [class.copied]="copied">
            {{ copied ? '✓ Copied!' : '⎘ Copy' }}
          </button>
        </div>

        <div class="stats-row">
          <div class="stat">
            <span class="stat-val">{{ prompt.content.split(' ').length }}</span>
            <span class="stat-label">words</span>
          </div>
          <div class="stat">
            <span class="stat-val">{{ prompt.content.length }}</span>
            <span class="stat-label">chars</span>
          </div>
          <div class="stat">
            <span class="stat-val">{{ prompt.view_count }}</span>
            <span class="stat-label">views</span>
          </div>
        </div>
      </article>
    </div>
  `,
  styles: [`
    .page { max-width: 800px; margin: 0 auto; padding: 48px 24px; }
    .back-link {
      display: inline-block; color: var(--text2); font-size: 13px;
      text-decoration: none; margin-bottom: 32px;
      transition: color 0.2s;
    }
    .back-link:hover { color: var(--accent); }
    .detail { }
    .detail-header { margin-bottom: 24px; }
    .meta-row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-bottom: 16px; }
    .badge { font-size: 12px; padding: 4px 12px; border-radius: 20px; font-weight: 700; }
    .view-pill {
      display: flex; align-items: center; gap: 6px;
      font-size: 12px; color: var(--accent);
      background: rgba(0,229,255,0.08); border: 1px solid rgba(0,229,255,0.2);
      padding: 4px 12px; border-radius: 20px;
      animation: pulse-glow 2s infinite;
    }
    .view-dot {
      width: 6px; height: 6px; border-radius: 50%;
      background: var(--accent); animation: blink 1s infinite;
    }
    @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }
    .date-tag { font-size: 11px; color: var(--text3); }
    h1 {
      font-family: var(--font-display); font-size: 32px; font-weight: 800;
      line-height: 1.2; margin-bottom: 14px; letter-spacing: -0.02em;
    }
    .tags { display: flex; flex-wrap: wrap; gap: 8px; }
    .pill {
      background: rgba(124,58,237,0.1); border: 1px solid rgba(124,58,237,0.25);
      color: #a78bfa; font-size: 11px; padding: 3px 10px; border-radius: 20px;
    }
    .complexity-bar {
      height: 3px; background: var(--border); border-radius: 2px;
      margin: 24px 0; overflow: hidden;
    }
    .bar-fill { height: 100%; border-radius: 2px; transition: width 0.8s cubic-bezier(.4,0,.2,1); }
    .bar-fill.bar-low    { background: var(--green); }
    .bar-fill.bar-medium { background: linear-gradient(90deg, var(--green), var(--yellow)); }
    .bar-fill.bar-high   { background: linear-gradient(90deg, var(--yellow), var(--red)); }
    .content-box {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: var(--radius2); padding: 28px; position: relative;
      margin-bottom: 24px;
    }
    .content-label {
      font-size: 10px; letter-spacing: 0.15em; color: var(--text3);
      margin-bottom: 14px;
    }
    .content-text {
      font-size: 15px; line-height: 1.8; color: var(--text);
      white-space: pre-wrap; word-break: break-word;
    }
    .copy-btn {
      position: absolute; top: 20px; right: 20px;
      background: var(--surface2); border: 1px solid var(--border2);
      color: var(--text2); font-size: 11px; padding: 6px 12px;
      border-radius: var(--radius); transition: all 0.2s;
    }
    .copy-btn:hover { border-color: var(--accent); color: var(--accent); }
    .copy-btn.copied { border-color: var(--green); color: var(--green); }
    .stats-row {
      display: flex; gap: 20px;
    }
    .stat {
      flex: 1; background: var(--surface); border: 1px solid var(--border);
      border-radius: var(--radius2); padding: 20px; text-align: center;
    }
    .stat-val {
      display: block; font-family: var(--font-display);
      font-size: 28px; font-weight: 800; color: var(--accent);
    }
    .stat-label { font-size: 11px; color: var(--text3); letter-spacing: 0.1em; }
    .skeleton-detail {
      height: 400px; background: var(--surface); border-radius: var(--radius2);
      animation: shimmer 1.5s infinite;
      background: linear-gradient(90deg, var(--surface) 25%, var(--surface2) 50%, var(--surface) 75%);
      background-size: 200% 100%;
    }
    @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
    .error-msg { color: var(--red); padding: 20px; background: rgba(239,68,68,0.08); border-radius: var(--radius); border: 1px solid rgba(239,68,68,0.2); }
  `]
})
export class PromptDetailComponent implements OnInit {
  prompt: Prompt | null = null;
  loading = true;
  error = '';
  copied = false;

  constructor(private route: ActivatedRoute, private svc: PromptService) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.svc.getPrompt(id).subscribe({
      next: p => { this.prompt = p; this.loading = false; },
      error: () => { this.error = 'Prompt not found.'; this.loading = false; }
    });
  }

  getBadgeClass(c: number) {
    if (c <= 3) return 'badge badge-low';
    if (c <= 6) return 'badge badge-medium';
    return 'badge badge-high';
  }

  getBarClass(c: number) {
    if (c <= 3) return 'bar-low';
    if (c <= 6) return 'bar-medium';
    return 'bar-high';
  }

  copy(text: string) {
    navigator.clipboard.writeText(text).then(() => {
      this.copied = true;
      setTimeout(() => this.copied = false, 2000);
    });
  }
}
