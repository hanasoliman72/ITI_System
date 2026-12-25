using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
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
    bool Admin => User.IsInRole("Admin");
    Task<bool> Teaches(int course) => db.Teaches.AnyAsync(t => t.CourseId == course && t.InstructorId == Id);
    async Task<bool> CanManage(int course) => Admin || await Teaches(course);

    // Everything the signed-in user is allowed to see, in the frontend's shape
    [HttpGet("data")]
    public async Task<IActionResult> Data()
    {
        var teaches = await db.Teaches.AsNoTracking().ToListAsync();
        var enrolls = await db.Enrollments.AsNoTracking().ToListAsync();
        if (User.IsInRole("Instructor"))
        {
            teaches = teaches.Where(t => t.InstructorId == Id).ToList();
            enrolls = enrolls.Where(e => teaches.Any(t => t.CourseId == e.CourseId)).ToList();
        }
        if (User.IsInRole("Student"))
        {
            enrolls = enrolls.Where(e => e.StudentId == Id).ToList();
            teaches = teaches.Where(t => enrolls.Any(e => e.CourseId == t.CourseId)).ToList();
        }
        var ids = teaches.Select(t => t.CourseId).Concat(enrolls.Select(e => e.CourseId)).ToHashSet();
        var courses = (await db.Courses.AsNoTracking().ToListAsync()).Where(c => Admin || ids.Contains(c.CourseId));
        var topics = (await db.Topics.AsNoTracking().ToListAsync()).Where(t => Admin || ids.Contains(t.CourseId));
        var students = (await db.Students.AsNoTracking().ToListAsync())
            .Where(s => User.IsInRole("Student") ? s.StudentId == Id : enrolls.Any(e => e.StudentId == s.StudentId));
        var instructors = (await db.Instructors.AsNoTracking().ToListAsync()).Where(i => User.IsInRole("Instructor") && i.InstructorId == Id);

        var departments = await db.Departments.Select(x => new { id = x.DeptId.ToString(), name = x.Name }).ToListAsync();
        var branches = await db.Branches.Select(x => new { id = x.BranchId.ToString(), name = x.Name }).ToListAsync();
        return Ok(new {
            departments, branches,
            students = students.Select(s => new { id = $"{s.StudentId}", firstName = s.Fname, lastName = s.Lname, email = s.Email,
                dept = $"{s.DeptId}", branch = $"{s.BranchId}", gender = s.Gender, phone = s.Phone, address = s.Address, faculty = s.Faculty, birthDate = s.BirthDate }),
            instructors = instructors.Select(i => new { id = $"{i.InstructorId}", firstName = i.Fname, lastName = i.Lname, email = i.Email,
                dept = $"{i.DeptId}", branch = $"{i.BranchId}", gender = i.Gender, phone = i.Phone }),
            courses = courses.Select(c => new { id = $"{c.CourseId}", name = c.Name, description = c.Description ?? "", code = "", dept = "", branch = "",
                durationHours = c.DurationHours, maxDegree = c.MaxDegree, minDegree = c.MinDegree }),
            topics = topics.Select(t => new { id = $"{t.TopicId}", course = $"{t.CourseId}", name = t.Name, description = "" }),
            assignments = teaches.Select(t => new { id = $"{t.CourseId}-{t.BranchId}-{t.DeptId}", course = $"{t.CourseId}", instructor = $"{t.InstructorId}" }),
            enrollments = enrolls.Select(e => new { id = $"{e.StudentId}-{e.CourseId}", student = $"{e.StudentId}", course = $"{e.CourseId}", grade = e.Grade?.ToString() ?? "" })
        });
    }

    [HttpPut("me"), Authorize(Roles = "Student,Instructor")]
    public async Task<IActionResult> Profile(ProfileDto d)
    {
        if (User.IsInRole("Student"))
        {
            var s = (await db.Students.FindAsync(Id))!;
            (s.Fname, s.Lname, s.Email, s.Phone, s.Address, s.Faculty) = (d.FirstName, d.LastName, d.Email, d.Phone, d.Address, d.Faculty);
        }
        else
        {
            var i = (await db.Instructors.FindAsync(Id))!;
            (i.Fname, i.Lname, i.Email, i.Phone) = (d.FirstName, d.LastName, d.Email, d.Phone);
        }
        await db.SaveChangesAsync();
        return NoContent();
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
    public async Task<IActionResult> AddTopic(TopicInput d)
    {
        if (!await CanManage(d.CourseID)) return Forbid();
        db.Topics.Add(new Topic { Name = d.Name, CourseId = d.CourseID });
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPut("topics/{id}"), Authorize(Roles = "Admin,Instructor")]
    public async Task<IActionResult> EditTopic(int id, TopicInput d)
    {
        var t = await db.Topics.FindAsync(id);
        if (t == null) return NotFound();
        if (!await CanManage(t.CourseId) || !await CanManage(d.CourseID)) return Forbid();
        (t.Name, t.CourseId) = (d.Name, d.CourseID);
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("topics/{id}"), Authorize(Roles = "Admin,Instructor")]
    public async Task<IActionResult> DeleteTopic(int id)
    {
        var t = await db.Topics.FindAsync(id);
        if (t == null) return NotFound();
        if (!await CanManage(t.CourseId)) return Forbid();
        db.Remove(t);
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPost("teaches"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> Assign(TeachInput d)
    {
        var i = await db.Instructors.FindAsync(d.InstructorID);
        if (i == null) return NotFound();
        if (await db.Teaches.AnyAsync(t => t.CourseId == d.CourseID && t.BranchId == i.BranchId && t.DeptId == i.DeptId))
            return Conflict(new { error = "This course already has an instructor in that department and branch." });
        db.Teaches.Add(new Teach { CourseId = d.CourseID, InstructorId = d.InstructorID, BranchId = i.BranchId, DeptId = i.DeptId });
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("teaches/{course}-{branch}-{dept}"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> Unassign(int course, int branch, int dept)
    {
        await db.Teaches.Where(t => t.CourseId == course && t.BranchId == branch && t.DeptId == dept).ExecuteDeleteAsync();
        return NoContent();
    }

    [HttpPost("enrollments"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> Enroll(EnrollmentInput d)
    {
        db.Enrollments.Add(new Enrollment { StudentId = d.StudentID, CourseId = d.CourseID, Grade = d.Grade });
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPut("enrollments/{student}-{course}"), Authorize(Roles = "Admin,Instructor")]
    public async Task<IActionResult> Grade(int student, int course, EnrollmentInput d)
    {
        if (!await CanManage(course)) return Forbid();
        var e = await db.Enrollments.FindAsync(student, course);
        if (e == null) return NotFound();
        e.Grade = d.Grade;
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("enrollments/{student}-{course}"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> Unenroll(int student, int course)
    {
        await db.Enrollments.Where(e => e.StudentId == student && e.CourseId == course).ExecuteDeleteAsync();
        return NoContent();
    }
}
