export interface AuthResponse {
  token: string;
  email: string;
}

export interface WorkoutCreateRequest {
  exerciseType: string;
  startedAt: string;
  durationMinutes: number;
  caloriesBurned: number;
  difficulty: number;
  fatigue: number;
  notes?: string | null;
}

export interface WorkoutResponse extends WorkoutCreateRequest {
  id: number;
}

export interface WeeklyProgressResponse {
  weekNumber: number;
  period: string;
  workoutCount: number;
  totalDurationMinutes: number;
  averageDifficulty: number;
  averageFatigue: number;
}

