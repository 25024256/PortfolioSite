using System.Security.Claims;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace PortfolioAPI.Features.Auth;

public static class AuthEndpoints
{
    public static void MapAuthEndpoints(this IEndpointRouteBuilder app)
    {
        var authGroup = app.MapGroup("/api/auth").WithTags("Authentication");

        // Geeft de ingelogde gebruiker en rollen terug (of 401 als niet ingelogd)
        authGroup.MapGet("/me", async (
            ClaimsPrincipal principal,
            UserManager<IdentityUser> userManager) =>
        {
            if (principal.Identity?.IsAuthenticated != true)
            {
                return Results.Unauthorized();
            }

            var user = await userManager.GetUserAsync(principal);
            if (user is null)
            {
                return Results.Unauthorized();
            }

            var roles = await userManager.GetRolesAsync(user);
            return Results.Ok(new
            {
                email = user.Email,
                roles
            });
        });

        // Logt in met cookie-sessie zodat credentials: 'include' werkt
        authGroup.MapPost("/login", async (
            LoginRequestDto dto,
            SignInManager<IdentityUser> signInManager) =>
        {
            var result = await signInManager.PasswordSignInAsync(
                dto.Email,
                dto.Password,
                isPersistent: true,
                lockoutOnFailure: false);

            if (!result.Succeeded)
            {
                return Results.Unauthorized();
            }

            return Results.Ok(new { message = "Ingelogd" });
        });

        // Logt de huidige sessie uit
        authGroup.MapPost("/logout", async (SignInManager<IdentityUser> signInManager) =>
        {
            await signInManager.SignOutAsync();
            return Results.Ok(new { message = "Uitgelogd" });
        });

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

        // CSRF-token endpoint zodat client.js bij POST/PUT/DELETE een token kan ophalen
        app.MapGet("/api/security/csrf", ([FromServices] IAntiforgery antiforgery, HttpContext context) =>
        {
            var tokens = antiforgery.GetAndStoreTokens(context);
            return Results.Ok(new { token = tokens.RequestToken });
        });

        // Aparte groep voor de standaard Identity-endpoints (zoals /api/identity/login)
        app.MapGroup("/api/identity")
            .WithTags("Identity")
            .MapIdentityApi<IdentityUser>();
    }
}