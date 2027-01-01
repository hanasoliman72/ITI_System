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

[ApiController, Route("api"), Authorize(Roles = "Student")]
public class StudentExamsController(ITIContext db) : ApiControllerBase
{
    async Task<Dictionary<string, object?>?> ExamInfo(int examId, int grace = 0) =>
        (await db.Query("SP_Web_ExamInfo", new { ExamID = examId, StudentID = UserId, Grace = grace }))[0].FirstOrDefault();

    // Students get the questions WITHOUT IsCorrect, and only for exams assigned to them
    [HttpGet("exams/{examId}")]
    public async Task<IActionResult> GetExam(int examId)
    {
        var info = await ExamInfo(examId);
        if (info == null || !(bool)info["assigned"]!) return Forbid();
        if (!(bool)info["isOpen"]!) return BadRequest(new { error = "This exam is not open now." });
        var r = await db.Query("SP_Web_ExamQuestions", new { ExamID = examId });
        return Ok(r[0].Select(q => new {
            questionId = q["questionId"], text = q["text"], type = q["type"], mark = q["mark"],
            choices = r[1].Where(c => Equals(c["questionId"], q["questionId"])).Select(c => new { choiceNumber = c["choiceNumber"], text = c["text"] })
        }));
    }

    [HttpPost("exams/{examId}/submit")]
    public async Task<IActionResult> Submit(int examId, SubmitExamDto d)
    {
        var info = await ExamInfo(examId, 2);
        if (info == null || !(bool)info["assigned"]!) return Forbid();
        // 2 minutes of grace for the automatic submit at the deadline
        if (!(bool)info["isOpen"]!) return BadRequest(new { error = "The exam time is over or has not started." });
        var answers = new DataTable("AnswerList");
        answers.Columns.Add("QuestionID", typeof(int));
        answers.Columns.Add("ChoiceNumber", typeof(int));
        foreach (var a in d.Answers) answers.Rows.Add(a.QuestionID, (object?)a.ChoiceNumber ?? DBNull.Value);
        await db.Proc("SP_ExamAnswer", new { ExamID = examId, StudentID = UserId, Answers = answers });
        return NoContent();
    }

    [HttpGet("exams/{examId}/result")]
    public async Task<IActionResult> Result(int examId)
    {
        var id = UserId;
        var r = await db.Database.SqlQuery<ExamResultDto>($"EXEC dbo.SP_ExamCorrection @StudentID={id}, @ExamID={examId}").ToListAsync();
        return Ok(r.FirstOrDefault());
    }
}
