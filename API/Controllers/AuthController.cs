using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Test_ITI.Data;
using Test_ITI.DTOs;
using Test_ITI.Models;

namespace Test_ITI.Controllers;

[ApiController, Route("api/auth")]
public class AuthController(ITIContext db, IConfiguration config) : ControllerBase
{
    static readonly PasswordHasher<object> Hasher = new();

    [HttpPost("admin/login")]
    public async Task<IActionResult> Admin(LoginDto d) =>
        d.Email == config["Admin:Email"] && d.Password == config["Admin:Password"]
            ? await SignIn(0, "Admin") : Unauthorized();

    [HttpPost("instructor/login")]
    public async Task<IActionResult> Instructor(LoginDto d)
    {
        var u = await db.Instructors.FirstOrDefaultAsync(x => x.Email == d.Email);
        return u != null && Valid(u.HashPassword, d.Password) ? await SignIn(u.InstructorId, "Instructor") : Unauthorized();
    }

    [HttpPost("student/login")]
    public async Task<IActionResult> Student(LoginDto d)
    {
        var u = await db.Students.FirstOrDefaultAsync(x => x.Email == d.Email);
        return u != null && Valid(u.HashPassword, d.Password) ? await SignIn(u.StudentId, "Student") : Unauthorized();
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout() { await HttpContext.SignOutAsync(); return NoContent(); }

    static bool Valid(string hash, string password)
    {
        try { return Hasher.VerifyHashedPassword(new(), hash, password) != PasswordVerificationResult.Failed; }
        catch (FormatException) { return false; } // old rows that are not real hashes
    }

    async Task<IActionResult> SignIn(int id, string role)
    {
        var identity = new ClaimsIdentity(
            [new Claim(ClaimTypes.NameIdentifier, id.ToString()), new Claim(ClaimTypes.Role, role)],
            CookieAuthenticationDefaults.AuthenticationScheme);
        await HttpContext.SignInAsync(new ClaimsPrincipal(identity));
        return Ok(new { id, role });
    }
}
