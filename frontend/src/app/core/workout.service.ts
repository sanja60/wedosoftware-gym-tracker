import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { WeeklyProgressResponse, WorkoutCreateRequest, WorkoutResponse } from './models';

@Injectable({ providedIn: 'root' })
export class WorkoutService {
  private readonly apiUrl = 'http://localhost:5045/api/workouts';

  constructor(private http: HttpClient) {}

  getAll(): Observable<WorkoutResponse[]> {
    return this.http.get<WorkoutResponse[]>(this.apiUrl);
  }

  create(request: WorkoutCreateRequest): Observable<WorkoutResponse> {
    return this.http.post<WorkoutResponse>(this.apiUrl, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getProgress(year: number, month: number): Observable<WeeklyProgressResponse[]> {
    return this.http.get<WeeklyProgressResponse[]>(`${this.apiUrl}/progress?year=${year}&month=${month}`);
  }
}

