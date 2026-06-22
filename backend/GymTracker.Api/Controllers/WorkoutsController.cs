using System.Security.Claims;
using GymTracker.Api.Data;
using GymTracker.Api.Dtos;
using GymTracker.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GymTracker.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class WorkoutsController : ControllerBase
{
    private readonly AppDbContext _db;

    public WorkoutsController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<ActionResult<List<WorkoutResponse>>> GetMyWorkouts()
    {
        var userId = GetUserId();

        var workouts = await _db.Workouts
            .Where(workout => workout.AppUserId == userId)
            .OrderByDescending(workout => workout.StartedAt)
            .Select(workout => ToResponse(workout))
            .ToListAsync();

        return Ok(workouts);
    }

    [HttpPost]
    public async Task<ActionResult<WorkoutResponse>> Create(WorkoutCreateRequest request)
    {
        if (request.DurationMinutes <= 0 || request.CaloriesBurned < 0)
        {
            return BadRequest("Duration must be positive and calories cannot be negative.");
        }

        if (request.Difficulty is < 1 or > 10 || request.Fatigue is < 1 or > 10)
        {
            return BadRequest("Difficulty and fatigue must be between 1 and 10.");
        }

        var workout = new Workout
        {
            AppUserId = GetUserId(),
            ExerciseType = request.ExerciseType.Trim(),
            StartedAt = request.StartedAt,
            DurationMinutes = request.DurationMinutes,
            CaloriesBurned = request.CaloriesBurned,
            Difficulty = request.Difficulty,
            Fatigue = request.Fatigue,
            Notes = request.Notes
        };

        _db.Workouts.Add(workout);
        await _db.SaveChangesAsync();

        return Ok(ToResponse(workout));
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var userId = GetUserId();
        var workout = await _db.Workouts.FirstOrDefaultAsync(workout =>
            workout.Id == id && workout.AppUserId == userId);

        if (workout is null)
        {
            return NotFound();
        }

        _db.Workouts.Remove(workout);
        await _db.SaveChangesAsync();

        return NoContent();
    }

    [HttpGet("progress")]
    public async Task<ActionResult<List<WeeklyProgressResponse>>> GetProgress(int year, int month)
    {
        if (month is < 1 or > 12)
        {
            return BadRequest("Month must be between 1 and 12.");
        }

        var userId = GetUserId();
        var start = new DateTime(year, month, 1);
        var end = start.AddMonths(1);
        var daysInMonth = DateTime.DaysInMonth(year, month);
        var weekCount = (int)Math.Ceiling(daysInMonth / 7.0);

        var workouts = await _db.Workouts
            .Where(workout => workout.AppUserId == userId)
            .Where(workout => workout.StartedAt >= start && workout.StartedAt < end)
            .ToListAsync();

        var response = Enumerable.Range(0, weekCount)
            .Select(index =>
            {
                var startDay = index * 7 + 1;
                var endDay = Math.Min(startDay + 6, daysInMonth);
                var items = workouts
                    .Where(workout => workout.StartedAt.Day >= startDay && workout.StartedAt.Day <= endDay)
                    .ToList();

                return new WeeklyProgressResponse(
                    WeekNumber: index + 1,
                    Period: $"{startDay}-{endDay}",
                    WorkoutCount: items.Count,
                    TotalDurationMinutes: items.Sum(workout => workout.DurationMinutes),
                    AverageDifficulty: items.Count == 0 ? 0 : Math.Round(items.Average(workout => workout.Difficulty), 2),
                    AverageFatigue: items.Count == 0 ? 0 : Math.Round(items.Average(workout => workout.Fatigue), 2));
            })
            .ToList();

        return Ok(response);
    }

    private int GetUserId()
    {
        var id = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return int.Parse(id!);
    }

    private static WorkoutResponse ToResponse(Workout workout)
    {
        return new WorkoutResponse(
            workout.Id,
            workout.ExerciseType,
            workout.StartedAt,
            workout.DurationMinutes,
            workout.CaloriesBurned,
            workout.Difficulty,
            workout.Fatigue,
            workout.Notes);
    }
}
