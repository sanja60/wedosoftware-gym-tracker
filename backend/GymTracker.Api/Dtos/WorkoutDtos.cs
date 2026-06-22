namespace GymTracker.Api.Dtos;

public record WorkoutCreateRequest(
    string ExerciseType,
    DateTime StartedAt,
    int DurationMinutes,
    int CaloriesBurned,
    int Difficulty,
    int Fatigue,
    string? Notes);

public record WorkoutResponse(
    int Id,
    string ExerciseType,
    DateTime StartedAt,
    int DurationMinutes,
    int CaloriesBurned,
    int Difficulty,
    int Fatigue,
    string? Notes);

public record WeeklyProgressResponse(
    int WeekNumber,
    string Period,
    int WorkoutCount,
    int TotalDurationMinutes,
    double AverageDifficulty,
    double AverageFatigue);

