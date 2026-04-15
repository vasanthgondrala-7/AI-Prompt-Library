import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Prompt, CreatePromptPayload, Tag } from '../models/prompt.model';

@Injectable({ providedIn: 'root' })
export class PromptService {
  private base = '/api';

  constructor(private http: HttpClient) {}

  getPrompts(tagSlug?: string): Observable<Prompt[]> {
    let params = new HttpParams();
    if (tagSlug) params = params.set('tag', tagSlug);
    return this.http.get<Prompt[]>(`${this.base}/prompts/`, { params });
  }

  getPrompt(id: number): Observable<Prompt> {
    return this.http.get<Prompt>(`${this.base}/prompts/${id}/`);
  }

  createPrompt(data: CreatePromptPayload): Observable<Prompt> {
    return this.http.post<Prompt>(`${this.base}/prompts/`, data);
  }

  getTags(): Observable<Tag[]> {
    return this.http.get<Tag[]>(`${this.base}/tags/`);
  }
}
