using System.Data;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Test_ITI.Data;
using Test_ITI.DTOs;
using Test_ITI.Models;

namespace Test_ITI.Controllers;

[ApiController, Route("api")]
public class ExamController(ITIContext db) : ControllerBase
{
    int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    Task<bool> Teaches(int course) => db.Teaches.AnyAsync(t => t.CourseId == course && t.InstructorId == UserId);

    [HttpPost("questions"), Authorize(Roles = "Instructor")]
    public async Task<IActionResult> AddQuestion(QuestionCreateDto d)
    {
        if (!await Teaches(d.CourseID)) return Forbid();
        var choices = new DataTable("ChoiceList");
        choices.Columns.Add("ChoiceNumber", typeof(int));
        choices.Columns.Add("Text", typeof(string));
        choices.Columns.Add("IsCorrect", typeof(bool));
        foreach (var c in d.Choices) choices.Rows.Add(c.ChoiceNumber, c.Text, c.IsCorrect);
        return Ok(new { id = await db.Proc("SP_InsertQuestionWithChoices", new { d.Text, d.Mark, d.Type, d.CourseID, Choices = choices }) });
    }

    [HttpDelete("questions/{id}"), Authorize(Roles = "Instructor")]
    public async Task<IActionResult> DeleteQuestion(int id) {
        var q = await db.Questions.FindAsync(id);
        if (q == null) return NotFound();
        if (!await Teaches(q.CourseId)) return Forbid();
        await db.Proc("SP_DeleteQuestion", new { QuestionID = id }); return NoContent(); }

    [HttpPost("exams"), Authorize(Roles = "Instructor")]
    public async Task<IActionResult> Generate(ExamGenerateDto d) => Ok(new { examId = await db.Proc("SP_ExamGeneration",
        new { course = d.Course, numOfTF = d.NumOfTF, numOfMCQ = d.NumOfMCQ, d.ExamDate, d.Duration }) });

    [HttpPost("exams/{examId}/students/{studentId}"), Authorize(Roles = "Instructor")]
    public async Task<IActionResult> AssignStudent(int examId, int studentId)
    {
        await db.Proc("SP_InsertTakes", new { StudentID = studentId, ExamID = examId });
        return NoContent();
    }

    // Students get the questions WITHOUT IsCorrect, and only for exams assigned to them
    [HttpGet("exams/{examId}"), Authorize(Roles = "Student")]
    public async Task<IActionResult> GetExam(int examId)
    {
        if (!await Assigned(examId)) return Forbid();
        if (!await IsOpen(examId, 0)) return BadRequest(new { error = "This exam is not open now." });
        return Ok(await db.Includes.Where(i => i.ExamId == examId).Select(i => new {
            i.QuestionId, i.Question.Text, i.Question.Type, i.Question.Mark,
            Choices = i.Question.Choices.OrderBy(c => c.ChoiceNumber).Select(c => new { c.ChoiceNumber, c.Text })
        }).ToListAsync());
    }

    [HttpPost("exams/{examId}/submit"), Authorize(Roles = "Student")]
    public async Task<IActionResult> Submit(int examId, SubmitExamDto d)
    {
        if (!await Assigned(examId)) return Forbid();
        // 2 minutes of grace for the automatic submit at the deadline
        if (!await IsOpen(examId, 2)) return BadRequest(new { error = "The exam time is over or has not started." });
        var answers = new DataTable("AnswerList");
        answers.Columns.Add("QuestionID", typeof(int));
        answers.Columns.Add("ChoiceNumber", typeof(int));
        foreach (var a in d.Answers) answers.Rows.Add(a.QuestionID, (object?)a.ChoiceNumber ?? DBNull.Value);
        await db.Proc("SP_ExamAnswer", new { ExamID = examId, StudentID = UserId, Answers = answers });

        var id = UserId;
        await db.Database.SqlQuery<ExamResultDto>(
            $"EXEC dbo.SP_ExamCorrection @StudentID={id}, @ExamID={examId}"
        ).ToListAsync();
        return NoContent();
    }

    [HttpGet("exams/{examId}/result"), Authorize(Roles = "Student")]
    public async Task<IActionResult> Result(int examId)
    {
        var id = UserId;
        var r = await db.Database.SqlQuery<ExamResultDto>($"EXEC dbo.SP_ExamCorrection @StudentID={id}, @ExamID={examId}").ToListAsync();
        return Ok(r.FirstOrDefault());
    }

    async Task<bool> IsOpen(int examId, int grace)
    {
        var e = await db.Exams.AsNoTracking().FirstOrDefaultAsync(x => x.ExamId == examId);
        return e != null && DateTime.Now >= e.ExamDate && DateTime.Now <= e.ExamDate.AddMinutes(e.Duration + grace);
    }

    Task<bool> Assigned(int examId) => db.Takes.AnyAsync(t => t.ExamId == examId && t.StudentId == UserId);
}
