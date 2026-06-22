import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { WeeklyProgressResponse, WorkoutResponse } from '../core/models';
import { WorkoutService } from '../core/workout.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {
  private fb = inject(FormBuilder);
  private workoutService = inject(WorkoutService);
  private cdr = inject(ChangeDetectorRef);

  workouts: WorkoutResponse[] = [];
  progress: WeeklyProgressResponse[] = [];
  error = '';
  successMessage = '';
  saving = false;
  workoutIdToDelete: number | null = null;

  monthControl = new FormControl(this.currentMonth(), { nonNullable: true });

  form = this.fb.nonNullable.group({
    exerciseType: ['Cardio', Validators.required],
    startedAt: [this.localDateTime(), Validators.required],
    durationMinutes: [45, [Validators.required, Validators.min(1)]],
    caloriesBurned: [300, [Validators.required, Validators.min(0)]],
    difficulty: [5, [Validators.required, Validators.min(1), Validators.max(10)]],
    fatigue: [5, [Validators.required, Validators.min(1), Validators.max(10)]],
    notes: ['']
  });

  ngOnInit(): void {
    this.loadAll();
  }

  saveWorkout(): void {
    if (this.form.invalid || this.saving) {
      this.form.markAllAsTouched();
      return;
    }

    this.error = '';
    this.successMessage = '';
    this.saving = true;
    this.cdr.detectChanges();

    this.workoutService.create(this.form.getRawValue()).subscribe({
      next: workout => {
        this.workouts = [workout, ...this.workouts];
        this.successMessage = 'Trening je sačuvan.';
        this.saving = false;
        this.form.patchValue({ notes: '' });
        this.loadProgress();
        this.cdr.detectChanges();
      },
      error: err => {
        this.saving = false;
        this.error = err.error || 'Trening nije sačuvan.';
        this.cdr.detectChanges();
      }
    });
  }

askDeleteWorkout(id: number): void {
  this.workoutIdToDelete = id;
}

cancelDelete(): void {
  this.workoutIdToDelete = null;
}  

deleteWorkout(): void {
  if (this.workoutIdToDelete === null) {
    return;
  }

  const id = this.workoutIdToDelete;

  this.workoutService.delete(id).subscribe({
    next: () => {
      this.workouts = this.workouts.filter(workout => workout.id !== id);
      this.workoutIdToDelete = null;
      this.successMessage = 'Trening je obrisan.';
      this.loadProgress();
      this.cdr.detectChanges();
    },
    error: () => {
      this.workoutIdToDelete = null;
      this.error = 'Trening nije obrisan.';
      this.cdr.detectChanges();
    }
  });
}

  loadAll(): void {
    this.error = '';

    this.workoutService.getAll().subscribe({
      next: workouts => {
        this.workouts = workouts;
        this.cdr.detectChanges();
      },
      error: err => {
        this.error = err.error || 'Nije moguće učitati treninge.';
        this.workouts = [];
        this.cdr.detectChanges();
      }
    });

    this.loadProgress();
  }

  loadProgress(): void {
    const [year, month] = this.monthControl.value.split('-').map(Number);

    this.workoutService.getProgress(year, month).subscribe({
      next: progress => {
        this.progress = progress;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Nije moguće učitati napredak.';
        this.cdr.detectChanges();
      }
    });
  }

  hasError(controlName: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.touched || control.dirty);
  }

  private currentMonth(): string {
    return new Date().toISOString().slice(0, 7);
  }

  private localDateTime(): string {
    const date = new Date();
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().slice(0, 16);
  }
}