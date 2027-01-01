using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using ITI_SYSTEM.Models;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
builder.Services.AddOpenApi();
builder.Services.AddDbContext<ITIContext>(options =>
	options.UseSqlServer(
		builder.Configuration.GetConnectionString("DefaultConnection")
	));

// cookie login
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.Cookie.SameSite = SameSiteMode.Strict;
        // return 401/403 instead of redirecting to a login page
        options.Events.OnRedirectToLogin = c => { c.Response.StatusCode = 401; return Task.CompletedTask; };
        options.Events.OnRedirectToAccessDenied = c => { c.Response.StatusCode = 403; return Task.CompletedTask; };
    });
builder.Services.AddAuthorization();

var app = builder.Build();

app.Use(async (ctx, next) =>
{
    try { await next(); }
    catch (Exception e) when (e is Microsoft.Data.SqlClient.SqlException || e is DbUpdateException)
    {
        ctx.Response.StatusCode = 400;
        await ctx.Response.WriteAsJsonAsync(new { error = e.GetBaseException().Message });
    }
});

// Configure the HTTP request pipeline.

if (app.Environment.IsDevelopment())
{
	app.MapOpenApi();
}

app.UseHttpsRedirection();

// turn stored procedure errors into readable responses
app.Use(async (context, next) =>
{
    try { await next(); }
    catch (SqlException e) when (e.Number >= 50000 || e.Number is 547 or 2601 or 2627)
    {
        context.Response.StatusCode = e.Number >= 50000 ? 400 : 409;
        await context.Response.WriteAsJsonAsync(new
        {
            error = e.Number >= 50000 ? e.Message : "Conflicts with existing data."
        });
    }
});

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
