using System.Data;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ITI_SYSTEM.Data;
using ITI_SYSTEM.DTOs;
using ITI_SYSTEM.Models;

namespace ITI_SYSTEM.Controllers;

public record ProfileDto(string FirstName, string LastName, string Email, string? Phone, string? Address, string? Faculty);
public record ChangePasswordDto(string Current, string Password);

[ApiController, Route("api"), Authorize]
public class ProfileController(ITIContext db, IConfiguration config) : ApiControllerBase
{
    async Task<IActionResult> Run(string proc, object args) { await db.Query(proc, args); return NoContent(); }

    [HttpGet("portal/me")]
    public async Task<IActionResult> Me()
    {
        if (Role == "Admin")
            return Ok(new { id = "0", role = "Admin", firstName = "System", lastName = "Admin", email = config["Admin:Email"], dept = "", branch = "" });
        var student = Role == "Student";
        var u = student ? await db.One("SP_SelectStudent", new { StudentID = UserId }) : await db.One("SP_SelectInstructor", new { InstructorID = UserId });
        if (u == null) return Unauthorized();
        return Ok(new { id = $"{UserId}", role = Role, firstName = u["fname"], lastName = u["lname"], email = u["email"], dept = $"{u["deptId"]}", branch = $"{u["branchId"]}",
            phone = u["phone"], address = student ? u["address"] : null, faculty = student ? u["faculty"] : null });
    }

    [HttpPut("me"), Authorize(Roles = "Student,Instructor")]
    public async Task<IActionResult> Profile(ProfileDto d)
    {
        if (User.IsInRole("Student"))
        {
            var s = (await db.One("SP_SelectStudent", new { StudentID = UserId }))!;
            return await Run("SP_UpdateStudent", new { StudentID = UserId, DeptID = s["deptId"], BranchID = s["branchId"], Fname = d.FirstName, Lname = d.LastName,
                d.Email, d.Phone, d.Address, d.Faculty, Gender = s["gender"], BirthDate = s["birthDate"] });
        }
        var i = (await db.One("SP_SelectInstructor", new { InstructorID = UserId }))!;
        return await Run("SP_UpdateInstructor", new { InstructorID = UserId, DeptID = i["deptId"], BranchID = i["branchId"], Fname = d.FirstName, Lname = d.LastName,
            d.Email, d.Phone, Degree = i["degree"], Gender = i["gender"], Salary = i["salary"], HireDate = i["hireDate"] });
    }

    [HttpPut("me/password"), Authorize(Roles = "Student,Instructor")]
    public async Task<IActionResult> Password(ChangePasswordDto d)
    {
        var hasher = new PasswordHasher<object>();
        var student = User.IsInRole("Student") ? await db.Students.FindAsync(UserId) : null;
        var teacher = student == null ? await db.Instructors.FindAsync(UserId) : null;
        var hash = student?.HashPassword ?? teacher!.HashPassword;
        if (hasher.VerifyHashedPassword(new(), hash, d.Current) == PasswordVerificationResult.Failed)
            return BadRequest(new { error = "Current password is incorrect." });
        if (student != null) student.HashPassword = hasher.HashPassword(new(), d.Password);
        else teacher!.HashPassword = hasher.HashPassword(new(), d.Password);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
