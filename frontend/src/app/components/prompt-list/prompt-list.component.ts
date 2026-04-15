import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PromptService } from '../../services/prompt.service';
import { Prompt, Tag } from '../../models/prompt.model';

@Component({
  selector: 'app-prompt-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page">
      <div class="page-header">
        <div class="header-left">
          <h1>AI Prompt <span class="accent">Library</span></h1>
          <p class="subtitle">{{ prompts.length }} prompts stored</p>
        </div>
        <div class="filter-bar">
          <button class="tag-filter" [class.active]="!activeTag" (click)="filterByTag(null)">All</button>
          <button
            *ngFor="let tag of tags"
            class="tag-filter"
            [class.active]="activeTag === tag.slug"
            (click)="filterByTag(tag.slug)">
            {{ tag.name }}
          </button>
        </div>
      </div>

      <div *ngIf="loading" class="loading-grid">
        <div class="skeleton" *ngFor="let i of [1,2,3,4,5,6]"></div>
      </div>

      <div *ngIf="error" class="error-msg">⚠ {{ error }}</div>

      <div *ngIf="!loading && prompts.length === 0 && !error" class="empty-state">
        <div class="empty-icon">⬡</div>
        <p>No prompts found. <a routerLink="/add-prompt">Add the first one →</a></p>
      </div>

      <div class="grid" *ngIf="!loading && prompts.length > 0">
        <a
          *ngFor="let p of prompts; let i = index"
          [routerLink]="['/prompts', p.id]"
          class="card animate-in"
          [style.animation-delay]="(i * 0.05) + 's'">
          <div class="card-top">
            <span class="badge" [ngClass]="getBadgeClass(p.complexity)">
              ⬡ {{ p.complexity }}/10
            </span>
            <span class="view-count">👁 {{ p.view_count }}</span>
          </div>
          <h3 class="card-title">{{ p.title }}</h3>
          <p class="card-preview">{{ p.content | slice:0:100 }}{{ p.content.length > 100 ? '…' : '' }}</p>
          <div class="card-tags" *ngIf="p.tags.length">
            <span class="pill" *ngFor="let t of p.tags">{{ t.name }}</span>
          </div>
          <div class="card-footer">
            <span class="date">{{ p.created_at | date:'MMM d, y' }}</span>
            <span class="arrow">→</span>
          </div>
        </a>
      </div>
    </div>
  `,
  styles: [`
    .page { max-width: 1200px; margin: 0 auto; padding: 48px 24px; }
    .page-header {
      display: flex; flex-wrap: wrap; gap: 20px;
      align-items: flex-start; justify-content: space-between;
      margin-bottom: 40px;
    }
    h1 {
      font-family: var(--font-display); font-size: 36px;
      font-weight: 800; letter-spacing: -0.02em; line-height: 1.1;
    }
    .accent { color: var(--accent); }
    .subtitle { color: var(--text3); font-size: 13px; margin-top: 6px; }
    .filter-bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .tag-filter {
      background: var(--surface); border: 1px solid var(--border);
      color: var(--text2); padding: 6px 14px; border-radius: 20px;
      font-size: 12px; font-family: var(--font-mono);
      cursor: pointer; transition: all 0.2s;
    }
    .tag-filter:hover { border-color: var(--accent); color: var(--accent); }
    .tag-filter.active {
      background: rgba(0,229,255,0.1); border-color: var(--accent);
      color: var(--accent);
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 20px;
    }
    .card {
      display: block; text-decoration: none;
      background: var(--surface); border: 1px solid var(--border);
      border-radius: var(--radius2); padding: 22px;
      transition: border-color 0.25s, transform 0.25s, box-shadow 0.25s;
      position: relative; overflow: hidden;
    }
    .card::before {
      content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
      background: linear-gradient(90deg, var(--accent), var(--accent2));
      opacity: 0; transition: opacity 0.25s;
    }
    .card:hover {
      border-color: var(--border2); transform: translateY(-3px);
      box-shadow: var(--glow);
    }
    .card:hover::before { opacity: 1; }
    .card-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .badge {
      font-size: 11px; padding: 3px 10px; border-radius: 20px;
      font-weight: 700; letter-spacing: 0.05em;
    }
    .view-count { font-size: 11px; color: var(--text3); }
    .card-title {
      font-family: var(--font-display); font-size: 17px; font-weight: 700;
      color: var(--text); margin-bottom: 10px; line-height: 1.3;
    }
    .card-preview { font-size: 13px; color: var(--text2); line-height: 1.6; margin-bottom: 14px; }
    .card-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; }
    .pill {
      background: rgba(124,58,237,0.1); border: 1px solid rgba(124,58,237,0.2);
      color: #a78bfa; font-size: 10px; padding: 2px 8px; border-radius: 20px;
    }
    .card-footer {
      display: flex; justify-content: space-between; align-items: center;
      padding-top: 12px; border-top: 1px solid var(--border);
    }
    .date { font-size: 11px; color: var(--text3); }
    .arrow { color: var(--accent); font-size: 14px; opacity: 0; transition: opacity 0.2s; }
    .card:hover .arrow { opacity: 1; }
    /* Loading skeletons */
    .loading-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px,1fr)); gap: 20px; }
    .skeleton {
      height: 200px; background: var(--surface);
      border-radius: var(--radius2); border: 1px solid var(--border);
      animation: shimmer 1.5s infinite;
      background: linear-gradient(90deg, var(--surface) 25%, var(--surface2) 50%, var(--surface) 75%);
      background-size: 200% 100%;
    }
    @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
    .empty-state { text-align: center; padding: 80px 0; color: var(--text2); }
    .empty-icon { font-size: 48px; color: var(--border2); margin-bottom: 16px; }
    .error-msg { color: var(--red); padding: 20px; background: rgba(239,68,68,0.08); border-radius: var(--radius); border: 1px solid rgba(239,68,68,0.2); }
  `]
})
export class PromptListComponent implements OnInit {
  prompts: Prompt[] = [];
  tags: Tag[] = [];
  loading = true;
  error = '';
  activeTag: string | null = null;

  constructor(private svc: PromptService) {}

  ngOnInit() {
    this.loadTags();
    this.loadPrompts();
  }

  loadTags() {
    this.svc.getTags().subscribe({ next: t => this.tags = t, error: () => {} });
  }

  loadPrompts(tagSlug?: string) {
    this.loading = true; this.error = '';
    this.svc.getPrompts(tagSlug).subscribe({
      next: p => { this.prompts = p; this.loading = false; },
      error: () => { this.error = 'Failed to load prompts. Is the backend running?'; this.loading = false; }
    });
  }

  filterByTag(slug: string | null) {
    this.activeTag = slug;
    this.loadPrompts(slug ?? undefined);
  }

  getBadgeClass(c: number) {
    if (c <= 3) return 'badge badge-low';
    if (c <= 6) return 'badge badge-medium';
    return 'badge badge-high';
  }
}
