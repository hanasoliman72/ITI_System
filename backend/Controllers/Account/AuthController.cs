using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ITI_SYSTEM.Data;
using ITI_SYSTEM.DTOs;
using ITI_SYSTEM.Models;
using System.Security.Cryptography;
using System.Text;

namespace ITI_SYSTEM.Controllers;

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
        if (u == null || !Valid(u.HashPassword, d.Password)) return Unauthorized();

        if (IsSha256(u.HashPassword, d.Password))   // upgrade the old hash
        {
            u.HashPassword = Hasher.HashPassword(new(), d.Password);
            await db.SaveChangesAsync();
        }
        return await SignIn(u.InstructorId, "Instructor");
    }

    [HttpPost("student/login")]
    public async Task<IActionResult> Student(LoginDto d)
    {
        var u = await db.Students.FirstOrDefaultAsync(x => x.Email == d.Email);
        if (u == null || !Valid(u.HashPassword, d.Password)) return Unauthorized();

        if (IsSha256(u.HashPassword, d.Password))   // upgrade the old hash
        {
            u.HashPassword = Hasher.HashPassword(new(), d.Password);
            await db.SaveChangesAsync();
        }
        return await SignIn(u.StudentId, "Student");
    }

    // matches CONVERT(VARCHAR(255), HASHBYTES('SHA2_256', ...), 2)
    static bool IsSha256(string hash, string password) =>
        hash.Equals(Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(password))),
            StringComparison.OrdinalIgnoreCase);

    static bool Valid(string hash, string password)
    {
        if (IsSha256(hash, password)) return true;
        try { return Hasher.VerifyHashedPassword(new(), hash, password) != PasswordVerificationResult.Failed; }
        catch (FormatException) { return false; }
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout() { await HttpContext.SignOutAsync(); return NoContent(); }

    async Task<IActionResult> SignIn(int id, string role)
    {
        var identity = new ClaimsIdentity(
            [new Claim(ClaimTypes.NameIdentifier, id.ToString()), new Claim(ClaimTypes.Role, role)],
            CookieAuthenticationDefaults.AuthenticationScheme);
        await HttpContext.SignInAsync(new ClaimsPrincipal(identity));
        return Ok(new { id, role });
    }
}
