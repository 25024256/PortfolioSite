# My Portfolio

Welcome to my web development portfolio!  
👉 [Click here to view my live website](https://25024256.github.io/PortfolioSite/)

## Frontend 
Start de frontend lokaal (vanuit de frontend-map):

```bash
npm ci
npm run dev
Voor de lokale koppeling met de backend (http://localhost:5255) en de frontend (http://localhost:5173) gebruikt de frontend-client credentials: 'include' voor sessiecookies en stuurt bij mutaties een CSRF-token mee. Voor een productiebuild gebruik je:

Bash
npm run build

## Backend API Specifications
This repository also contains the backend API for my portfolio.

- **Framework:** .NET 10.0 ASP.NET Core Web API
- **API Style & Architecture:** Minimal APIs structured according to Vertical Slice Architecture (divided into `Features/Projects` and `Features/Blogposts`).
- **Database:** SQL Server via Entity Framework Core.

### Database Configuration & Creation
1. Ensure SQL Server (Express) is running locally.
2. The connection string is located in `appsettings.json` under `DefaultConnection` and points to the local database `PortfolioDB`.
3. The tables are managed via EF Core Migrations. Run the following command to create the database:
   ```bash
   dotnet ef database update
   ```

## Backend API (.NET 10)

RESTful Web API gebouwd met **.NET 10**, **Entity Framework Core (SQL Server)** en **ASP.NET Core Identity** met rolgebaseerde autorisatie (RBAC), opgezet volgens **Vertical Slice Architecture** (`Projects`, `Blogposts` en `Auth`).

### Projectstructuur (`Backend/`)

```text
Backend/
├── Backend.slnx       # Solution-bestand voor de backend
├── PortfolioAPI/      # Minimal API met Projects, Blogposts en Identity Auth
└── Tests/             # xUnit integratietests (32 tests)
```
## Database Configuration & Creation

```text
Ensure SQL Server is running locally.

The connection string is located in appsettings.json under DefaultConnection and points to the local database PortfolioDB.

The tables are managed via EF Core Migrations. When starting the API, DbSeeder.SeedAsync applies pending migrations and ensures the roles Gast, Editor, and Admin exist in AspNetRoles. You can also apply migrations manually from the PortfolioAPI directory:
```
```bash
dotnet ef database update
```
### Registratie en lokale roltoekenning (Gast, Editor, Admin)
Er staan geen wachtwoorden of geheime sleutels in deze repository.

Nieuwe gebruiker (Gast): Registreer via POST /api/auth/register (bijvoorbeeld via Swagger). Elke nieuwe gebruiker krijgt automatisch de rol Gast.

Lokale toekenning van Editor of Admin: Koppel lokaal in je ontwikkeldatabase (PortfolioDB) het Id van de gebruiker (AspNetUsers) aan het Id van de rol Editor of Admin (AspNetRoles) in de tabel AspNetUserRoles:

```SQL
SELECT Id, Email, UserName FROM AspNetUsers;
SELECT Id, Name FROM AspNetRoles;

INSERT INTO AspNetUserRoles (UserId, RoleId)
VALUES ('<JOUW-USER-ID>', '<JOUW-ROLE-ID>');
```
Opnieuw inloggen: Log na een rolwijziging opnieuw in via POST /api/auth/login?useCookies=true (of in Swagger) zodat de sessie/cookie de bijgewerkte rol-claims bevat.

## Tests uitvoeren (dotnet test)
Voer vanuit de map Backend/ het volgende commando uit om de xUnit-integratietests te draaien:

```bash
dotnet test
```
