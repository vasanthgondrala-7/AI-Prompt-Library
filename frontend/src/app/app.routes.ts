import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'prompts', pathMatch: 'full' },
  {
    path: 'prompts',
    loadComponent: () => import('./components/prompt-list/prompt-list.component').then(m => m.PromptListComponent)
  },
  {
    path: 'prompts/:id',
    loadComponent: () => import('./components/prompt-detail/prompt-detail.component').then(m => m.PromptDetailComponent)
  },
  {
    path: 'add-prompt',
    loadComponent: () => import('./components/add-prompt/add-prompt.component').then(m => m.AddPromptComponent),
    canActivate: [authGuard]
  },
  {
    path: 'login',
    loadComponent: () => import('./components/login/login.component').then(m => m.LoginComponent)
  },
  { path: '**', redirectTo: 'prompts' }
];
