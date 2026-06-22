namespace GymTracker.Api.Models;

public class Workout
{
    public int Id { get; set; }
    public int AppUserId { get; set; }
    public AppUser User { get; set; } = null!;
    public string ExerciseType { get; set; } = string.Empty;
    public DateTime StartedAt { get; set; }
    public int DurationMinutes { get; set; }
    public int CaloriesBurned { get; set; }
    public int Difficulty { get; set; }
    public int Fatigue { get; set; }
    public string? Notes { get; set; }
}

