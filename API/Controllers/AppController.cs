using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Test_ITI.Data;
using Test_ITI.Models;

namespace Test_ITI.Controllers;

public record ProfileDto(string FirstName, string LastName, string Email, string? Phone, string? Address, string? Faculty);
public record ChangePasswordDto(string Current, string Password);
public record TopicInput(string Name, int CourseID);
public record TeachInput(int CourseID, int InstructorID);
public record EnrollmentInput(int StudentID, int CourseID, decimal? Grade);

[ApiController, Route("api"), Authorize]
public class AppController(ITIContext db) : ControllerBase
{
    int Id => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    string Role => User.FindFirstValue(ClaimTypes.Role)!;

    async Task<bool> CanManage(int? course) => course != null && (User.IsInRole("Admin") || await db.Teaches(Id, course));
    async Task<int?> TopicCourse(int id) =>
        (int?)(await db.Query("SP_SelectTopic"))[0].FirstOrDefault(t => (int)t["topicId"]! == id)?["courseId"];
    async Task<IActionResult> Run(string proc, object args) { await db.Query(proc, args); return NoContent(); }

    [HttpGet("data")]
    public async Task<IActionResult> Data()
    {
        var r = await db.Query("SP_Web_GetData", new { UserID = Id, Role });
        return Ok(new { departments = r[0], branches = r[1], students = r[2], instructors = r[3], courses = r[4], topics = r[5], assignments = r[6], enrollments = r[7] });
    }

    [HttpPut("me"), Authorize(Roles = "Student,Instructor")]
    public async Task<IActionResult> Profile(ProfileDto d)
    {
        if (User.IsInRole("Student"))
        {
            var s = (await db.One("SP_SelectStudent", new { StudentID = Id }))!;
            return await Run("SP_UpdateStudent", new { StudentID = Id, DeptID = s["deptId"], BranchID = s["branchId"], Fname = d.FirstName, Lname = d.LastName,
                d.Email, d.Phone, d.Address, d.Faculty, Gender = s["gender"], BirthDate = s["birthDate"] });
        }
        var i = (await db.One("SP_SelectInstructor", new { InstructorID = Id }))!;
        return await Run("SP_UpdateInstructor", new { InstructorID = Id, DeptID = i["deptId"], BranchID = i["branchId"], Fname = d.FirstName, Lname = d.LastName,
            d.Email, d.Phone, Degree = i["degree"], Gender = i["gender"], Salary = i["salary"], HireDate = i["hireDate"] });
    }

    [HttpPut("me/password"), Authorize(Roles = "Student,Instructor")]
    public async Task<IActionResult> Password(ChangePasswordDto d)
    {
        var hasher = new PasswordHasher<object>();
        var student = User.IsInRole("Student") ? await db.Students.FindAsync(Id) : null;
        var teacher = student == null ? await db.Instructors.FindAsync(Id) : null;
        var hash = student?.HashPassword ?? teacher!.HashPassword;
        if (hasher.VerifyHashedPassword(new(), hash, d.Current) == PasswordVerificationResult.Failed)
            return BadRequest(new { error = "Current password is incorrect." });
        if (student != null) student.HashPassword = hasher.HashPassword(new(), d.Password);
        else teacher!.HashPassword = hasher.HashPassword(new(), d.Password);
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPost("topics"), Authorize(Roles = "Admin,Instructor")]
    public async Task<IActionResult> AddTopic(TopicInput d) =>
        await CanManage(d.CourseID) ? await Run("SP_InsertTopic", new { d.Name, d.CourseID }) : Forbid();

    [HttpPut("topics/{id}"), Authorize(Roles = "Admin,Instructor")]
    public async Task<IActionResult> EditTopic(int id, TopicInput d) =>
        await CanManage(await TopicCourse(id)) && await CanManage(d.CourseID)
            ? await Run("SP_UpdateTopic", new { TopicID = id, d.Name, d.CourseID }) : Forbid();

    [HttpDelete("topics/{id}"), Authorize(Roles = "Admin,Instructor")]
    public async Task<IActionResult> DeleteTopic(int id) =>
        await CanManage(await TopicCourse(id)) ? await Run("SP_DeleteTopic", new { TopicID = id }) : Forbid();

    [HttpDelete("teaches/{course}-{branch}-{dept}"), Authorize(Roles = "Admin")]
    public Task<IActionResult> Unassign(int course, int branch, int dept) =>
        Run("SP_DeleteTeaches", new { CourseID = course, BranchID = branch, DeptID = dept });

    [HttpPost("enrollments"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> Enroll(EnrollmentInput d)
    {
        await db.Query("SP_InsertEnrollment", new { d.StudentID, d.CourseID });
        if (d.Grade != null) await db.Query("SP_UpdateEnrollment", new { d.StudentID, d.CourseID, d.Grade });
        return NoContent();
    }

    //[HttpPut("enrollments/{student}-{course}"), Authorize(Roles = "Admin,Instructor")]
    //public async Task<IActionResult> Grade(int student, int course, EnrollmentInput d) =>
    //    await CanManage(course) ? await Run("SP_UpdateEnrollment", new { StudentID = student, CourseID = course, d.Grade }) : Forbid();

    [HttpDelete("enrollments/{student}-{course}"), Authorize(Roles = "Admin")]
    public Task<IActionResult> Unenroll(int student, int course) => Run("SP_DeleteEnrollment", new { StudentID = student, CourseID = course });
}
