using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace Tests;

// WebApplicationFactory test echte HTTP-verzoeken of je hele API-pipeline en autorisatie samenwerken, 
// terwijl testisolatie ervoor zorgt dat tests onafhankelijk en herhaalbaar blijft,
// zonder de ontwikkeldatabase te vervuilen.
public class AuthTest : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly WebApplicationFactory<Program> _factory;
    private readonly HttpClient _client;

    // Start echte API Program als testserver
    public AuthTest(WebApplicationFactory<Program> factory)
    {
        _factory = factory;
        _client = factory.CreateClient();
    }

    // Registreren met geldige gegevens en sterk wachtwoord moet 200 OK geven
    [Fact]
    public async Task Register_ValidCredentials_ReturnsOk()
    {
        // Arrange
        var email = $"test_{Guid.NewGuid()}@example.com";
        var url = "/api/auth/register";
        var payload = new { email, password = "TestPassword123!" };

        // Act
        var response = await _client.PostAsJsonAsync(url, payload);

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    // Registreren met een te zwak wachtwoord moet 400 Bad Request geven
    [Fact]
    public async Task Register_WeakPassword_ReturnsBadRequest()
    {
        // Arrange
        var email = $"test_{Guid.NewGuid()}@example.com";
        var url = "/api/auth/register";
        var payload = new { email, password = "123" };

        // Act
        var response = await _client.PostAsJsonAsync(url, payload);

        // Assert
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    // Inloggen met geldige gegevens en useCookies=true moet 200 OK en een Set-Cookie header geven
    [Fact]
    public async Task Login_ValidCredentialsWithCookies_ReturnsOkAndSetsCookie()
    {
        // Arrange
        var email = $"test_{Guid.NewGuid()}@example.com";
        var password = "TestPassword123!";

        using (var scope = _factory.Services.CreateScope())
        {
            var userManager = scope.ServiceProvider.GetRequiredService<UserManager<IdentityUser>>();
            var user = new IdentityUser { UserName = email, Email = email, EmailConfirmed = true };
            await userManager.CreateAsync(user, password);
        }

        var url = "/api/auth/login?useCookies=true";
        var payload = new { email, password };

        // Act
        var response = await _client.PostAsJsonAsync(url, payload);

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.True(response.Headers.Contains("Set-Cookie"));
    }

    // Inloggen met een verkeerd wachtwoord moet 401 Unauthorized geven
    [Fact]
    public async Task Login_InvalidPassword_ReturnsUnauthorized()
    {
        // Arrange
        var email = $"test_{Guid.NewGuid()}@example.com";
        var password = "TestPassword123!";

        using (var scope = _factory.Services.CreateScope())
        {
            var userManager = scope.ServiceProvider.GetRequiredService<UserManager<IdentityUser>>();
            var user = new IdentityUser { UserName = email, Email = email, EmailConfirmed = true };
            await userManager.CreateAsync(user, password);
        }

        var url = "/api/auth/login?useCookies=true";
        var payload = new { email, password = "WrongPassword999!" };

        // Act
        var response = await _client.PostAsJsonAsync(url, payload);

        // Assert
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }
}