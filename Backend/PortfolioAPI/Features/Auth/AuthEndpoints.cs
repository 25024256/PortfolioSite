using Microsoft.AspNetCore.Identity;

namespace PortfolioAPI.Features.Auth;

public static class AuthEndpoints
{
    public static void MapAuthEndpoints(this IEndpointRouteBuilder app)
    {
        var authGroup = app.MapGroup("/api/auth").WithTags("Authentication");

        // Registratieroute die elke nieuwe gebruiker automatisch de rol "Gast" geeft
        authGroup.MapPost("/register", async (
            RegisterRequestDto dto,
            UserManager<IdentityUser> userManager) =>
        {
            var user = new IdentityUser
            {
                UserName = dto.Email,
                Email = dto.Email
            };

            var createResult = await userManager.CreateAsync(user, dto.Password);

            if (!createResult.Succeeded)
            {
                return Results.BadRequest(createResult.Errors);
            }

            // Standaard de rol "Gast" toekennen (nooit Editor of Admin)
            await userManager.AddToRoleAsync(user, "Gast");

            return Results.Ok(new { message = "Registratie geslaagd", role = "Gast" });
        });

        // Aparte groep voor de standaard Identity-endpoints (zoals /api/identity/login)
        app.MapGroup("/api/identity")
            .WithTags("Identity")
            .MapIdentityApi<IdentityUser>();
    }
}