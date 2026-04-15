import { Component, computed } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <nav class="navbar">
      <div class="nav-inner">
        <a routerLink="/prompts" class="brand">
          <span class="brand-icon">⬡</span>
          <span class="brand-text">PROMPT<em>NEXUS</em></span>
        </a>
        <div class="nav-links">
          <a routerLink="/prompts" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Library</a>
          <a routerLink="/add-prompt" routerLinkActive="active" class="btn-add">+ New Prompt</a>
          <ng-container *ngIf="auth.isLoggedIn(); else loginLink">
            <span class="user-tag">{{ auth.username() }}</span>
            <button class="btn-logout" (click)="auth.logout()">Logout</button>
          </ng-container>
          <ng-template #loginLink>
            <a routerLink="/login" routerLinkActive="active">Login</a>
          </ng-template>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      position: sticky; top: 0; z-index: 100;
      background: rgba(8,12,20,0.85);
      backdrop-filter: blur(16px);
      border-bottom: 1px solid var(--border);
      height: 64px;
    }
    .nav-inner {
      max-width: 1200px; margin: 0 auto;
      padding: 0 24px; height: 100%;
      display: flex; align-items: center; justify-content: space-between;
    }
    .brand {
      display: flex; align-items: center; gap: 10px;
      text-decoration: none; color: var(--text);
    }
    .brand-icon { font-size: 22px; color: var(--accent); }
    .brand-text {
      font-family: var(--font-display); font-size: 18px; font-weight: 800;
      letter-spacing: 0.08em;
    }
    .brand-text em { font-style: normal; color: var(--accent); }
    .nav-links { display: flex; align-items: center; gap: 20px; }
    .nav-links a {
      color: var(--text2); font-size: 13px; text-decoration: none;
      letter-spacing: 0.05em; transition: color 0.2s;
    }
    .nav-links a:hover, .nav-links a.active { color: var(--accent); }
    .btn-add {
      background: var(--accent); color: #000 !important;
      padding: 7px 16px; border-radius: var(--radius);
      font-weight: 700; font-size: 12px !important;
      transition: opacity 0.2s, transform 0.2s !important;
    }
    .btn-add:hover { opacity: 0.85; transform: translateY(-1px); }
    .user-tag {
      font-size: 12px; color: var(--accent2); padding: 4px 10px;
      background: rgba(124,58,237,0.12); border: 1px solid rgba(124,58,237,0.25);
      border-radius: 20px;
    }
    .btn-logout {
      background: transparent; color: var(--text3); font-size: 12px;
      border: 1px solid var(--border); padding: 5px 12px;
      border-radius: var(--radius); transition: all 0.2s;
    }
    .btn-logout:hover { color: var(--red); border-color: var(--red); }
  `]
})
export class NavbarComponent {
  constructor(public auth: AuthService) {}
}
