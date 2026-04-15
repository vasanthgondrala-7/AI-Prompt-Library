import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';

interface AuthResponse {
  token: string;
  username: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private base = '/api/auth';
  username = signal<string | null>(null);

  constructor(private http: HttpClient, private router: Router) {
    const stored = localStorage.getItem('username');
    if (stored) this.username.set(stored);
  }

  login(username: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.base}/login/`, { username, password }).pipe(
      tap(res => this.storeAuth(res))
    );
  }

  register(username: string, password: string, email: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.base}/register/`, { username, password, email }).pipe(
      tap(res => this.storeAuth(res))
    );
  }

  private storeAuth(res: AuthResponse) {
    localStorage.setItem('token', res.token);
    localStorage.setItem('username', res.username);
    this.username.set(res.username);
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    this.username.set(null);
    this.router.navigate(['/prompts']);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}
