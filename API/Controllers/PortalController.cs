using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Test_ITI.Data;
using Test_ITI.DTOs;
using Test_ITI.Models;

namespace Test_ITI.Controllers;

public record PublishExamDto(int CourseID, DateTime ExamDate, int Duration, List<int> QuestionIds);

[ApiController, Route("api/portal"), Authorize]
public class PortalController(ITIContext db, IConfiguration config) : ControllerBase
{
    int Id => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet("me")]
    public async Task<IActionResult> Me()
    {
        if (User.IsInRole("Student"))
        {
            var s = await db.Students.FindAsync(Id);
            return s == null ? Unauthorized() : Ok(new { id = $"{Id}", role = "Student", firstName = s.Fname, lastName = s.Lname, email = s.Email,
                dept = $"{s.DeptId}", branch = $"{s.BranchId}", phone = s.Phone, address = s.Address, faculty = s.Faculty });
        }
        if (User.IsInRole("Instructor"))
        {
            var i = await db.Instructors.FindAsync(Id);
            return i == null ? Unauthorized() : Ok(new { id = $"{Id}", role = "Instructor", firstName = i.Fname, lastName = i.Lname, email = i.Email,
                dept = $"{i.DeptId}", branch = $"{i.BranchId}", phone = i.Phone });
        }
        return Ok(new { id = "0", role = "Admin", firstName = "System", lastName = "Admin", email = config["Admin:Email"], dept = "", branch = "" });
    }

    // Questions, exams, results and instructor names visible to the signed-in user
    [HttpGet("academics")]
    public async Task<IActionResult> Academics()
    {
        bool student = User.IsInRole("Student"), admin = User.IsInRole("Admin");
        var mine = await db.Teaches.Where(t => t.InstructorId == Id).Select(t => t.CourseId).ToListAsync();

        var exams = db.Exams.AsNoTracking();
        var takes = db.Takes.AsNoTracking();
        if (student)
        {
            exams = exams.Where(e => e.Takes.Any(t => t.StudentId == Id));
            takes = takes.Where(t => t.StudentId == Id);
        }
        else if (!admin)
        {
            exams = exams.Where(e => mine.Contains(e.CourseId));
            takes = takes.Where(t => mine.Contains(t.Exam.CourseId));
        }

        var questions = student ? [] : await db.Questions.AsNoTracking()
            .Where(q => admin || mine.Contains(q.CourseId))
            .Select(q => new { id = q.QuestionId.ToString(), course = q.CourseId.ToString(), text = q.Text, type = q.Type, mark = q.Mark,
                options = q.Choices.OrderBy(c => c.ChoiceNumber).Select(c => c.Text).ToList(),
                correct = q.Choices.Where(c => c.IsCorrect).Select(c => c.ChoiceNumber - 1).FirstOrDefault() })
            .Cast<object>().ToListAsync();

        return Ok(new {
            questions,
            exams = await exams.Select(e => new { id = e.ExamId.ToString(), course = e.CourseId.ToString(), name = e.Course.Name + " exam #" + e.ExamId,
                date = e.ExamDate, duration = e.Duration, total = e.TotalMark ?? 0, questionCount = e.Includes.Count }).ToListAsync(),
            results = await takes.Where(t => t.Mark != null)
                .Select(t => new { id = t.StudentId + "-" + t.ExamId, exam = t.ExamId.ToString(), student = t.StudentId.ToString(), score = t.Mark }).ToListAsync(),
            teachers = await db.Teaches.Where(t => !student || db.Students.Any(s => s.StudentId == Id && s.DeptId == t.DeptId && s.BranchId == t.BranchId)).Select(t => new { course = t.CourseId.ToString(), id = t.InstructorId.ToString(),
                name = t.Instructor.Fname + " " + t.Instructor.Lname }).ToListAsync()
        });
    }

    [HttpDelete("exams/{id}"), Authorize(Roles = "Instructor")]
    public async Task<IActionResult> DeleteExam(int id)
    {
        var exam = await db.Exams.AsNoTracking().FirstOrDefaultAsync(e => e.ExamId == id);
        if (exam == null) return NotFound();
        if (!await db.Teaches.AnyAsync(t => t.CourseId == exam.CourseId && t.InstructorId == Id)) return Forbid();
        if (await db.Takes.AnyAsync(t => t.ExamId == id && t.Mark != null))
            return Conflict(new { error = "Students already submitted this exam, so it cannot be deleted." });
        await using var tx = await db.Database.BeginTransactionAsync();
        await db.Takes.Where(t => t.ExamId == id).ExecuteDeleteAsync();
        await db.Includes.Where(i => i.ExamId == id).ExecuteDeleteAsync();
        await db.Exams.Where(e => e.ExamId == id).ExecuteDeleteAsync();
        await tx.CommitAsync();
        return NoContent();
    }

    // Creates the exam from the previewed questions and assigns it to the enrolled students
    [HttpPost("exams"), Authorize(Roles = "Instructor")]
    public async Task<IActionResult> Publish(PublishExamDto d)
    {
        var course = await db.Courses.FindAsync(d.CourseID);
        if (course == null) return NotFound(new { error = "Course not found." });
        if (!await db.Teaches.AnyAsync(t => t.CourseId == d.CourseID && t.InstructorId == Id)) return Forbid();
        var ids = d.QuestionIds.Distinct().ToList();
        if (ids.Count == 0 || await db.Questions.CountAsync(q => ids.Contains(q.QuestionId) && q.CourseId == d.CourseID) != ids.Count)
            return BadRequest(new { error = "Choose questions from this course." });

        var list = new System.Data.DataTable();
        list.Columns.Add("QuestionID", typeof(int));
        foreach (var q in ids) list.Rows.Add(q);

        await using var tx = await db.Database.BeginTransactionAsync();
        var last = await db.Exams.MaxAsync(e => (int?)e.ExamId) ?? 0;
        await db.Database.ExecuteSqlRawAsync("EXEC dbo.SP_insertExam @date, @duration, @course, @questions",
            new Microsoft.Data.SqlClient.SqlParameter("@date", d.ExamDate),
            new Microsoft.Data.SqlClient.SqlParameter("@duration", d.Duration),
            new Microsoft.Data.SqlClient.SqlParameter("@course", d.CourseID),
            new Microsoft.Data.SqlClient.SqlParameter("@questions", list) { SqlDbType = System.Data.SqlDbType.Structured, TypeName = "dbo.QuestionIDList" });
        var exam = await db.Exams.Where(e => e.ExamId > last && e.CourseId == course.CourseId).OrderByDescending(e => e.ExamId).FirstOrDefaultAsync();
        if (exam == null) return BadRequest(new { error = "The exam was not created." });
        var students = await db.Enrollments.Where(e => e.CourseId == course.CourseId).Select(e => e.StudentId).ToListAsync();
        db.Takes.AddRange(students.Select(s => new Take { StudentId = s, ExamId = exam.ExamId }));
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        return Ok(new { examId = exam.ExamId });
    }
}
