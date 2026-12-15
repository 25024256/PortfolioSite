using Microsoft.EntityFrameworkCore;
using PortfolioAPI.Data;
using PortfolioAPI.Features.Projects;
using PortfolioAPI.Features.Blogposts;
using Microsoft.AspNetCore.Identity;
using PortfolioAPI.Features.Auth;

var builder = WebApplication.CreateBuilder(args);

// Registreert Swagger voor API-documentatie en testen in development
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Registreert antiforgery-service voor het ophalen en valideren van CSRF-tokens
builder.Services.AddAntiforgery();

// Leest toegestane frontend-URL's uit configuratie/omgevingsvariabelen en staat cookies toe
var frontendOrigins = builder.Configuration
    .GetSection("Cors:AllowedOrigins")
    .Get<string[]>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendCors", policy =>
    {
        var origins = (frontendOrigins is { Length: > 0 })
            ? frontendOrigins
            : new[] { "http://localhost:5173" };

        policy.WithOrigins(origins)
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// Koppelt PortfolioContext aan SQL Server via DefaultConnection
builder.Services.AddDbContext<PortfolioContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Registreert Identity met rolondersteuning en EF Core-opslag
builder.Services.AddIdentityApiEndpoints<IdentityUser>()
    .AddRoles<IdentityRole>()
    .AddEntityFrameworkStores<PortfolioContext>();

// Activeert authenticatie- en autorisatieservices (policies kunnen hier worden toegevoegd)
builder.Services.AddAuthentication();
builder.Services.AddAuthorization(options =>
{
    // Alleen Editor of Admin mag projecten en blogposts aanmaken, wijzigen of verwijderen
    options.AddPolicy("RequireEditorOrAdmin", policy =>
        policy.RequireRole("Editor", "Admin"));
});

var app = builder.Build();

// Configureert de HTTP-requestpipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// Moet vóór authenticatie, autorisatie en endpoints staan
app.UseCors("FrontendCors");

// Authenticatie en autorisatie moeten vóór de endpoints staan
app.UseAuthentication();
app.UseAuthorization();

// Registreert de routes per feature (vertical slice)
app.MapProjectEndpoints();
app.MapBlogpostEndpoints();
app.MapAuthEndpoints();

// Voert migraties en seeding uit bij het opstarten
await DbSeeder.SeedAsync(app.Services);

app.Run();

// Maakt Program zichtbaar voor WebApplicationFactory in xUnit-tests
public partial class Program { }