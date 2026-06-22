using GymTracker.Api.Models;

namespace GymTracker.Api.Services;

public interface IJwtTokenService
{
    string CreateToken(AppUser user);
}

