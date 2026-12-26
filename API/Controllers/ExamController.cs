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

    Task<bool> Teaches(int? course) => db.Teaches(UserId, course);
    async Task<Dictionary<string, object?>?> ExamInfo(int examId, int grace = 0) =>
        (await db.Query("SP_Web_ExamInfo", new { ExamID = examId, StudentID = UserId, Grace = grace }))[0].FirstOrDefault();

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
        var q = (await db.Query("SP_SelectQuestion"))[0].FirstOrDefault(x => (int)x["questionId"]! == id);
        if (q == null) return NotFound();
        if (!await Teaches((int)q["courseId"]!)) return Forbid();
        await db.Proc("SP_DeleteQuestion", new { QuestionID = id }); return NoContent(); }

    // Creates the exam with SP_ExamGeneration and assigns it to the enrolled students
    [HttpPost("exams"), Authorize(Roles = "Instructor")]
    public async Task<IActionResult> Generate(ExamGenerateDto d)
    {
        var course = (await db.Query("SP_SelectCourse"))[0].FirstOrDefault(c => (string)c["name"]! == d.Course);
        if (!await Teaches((int?)course?["courseId"])) return Forbid();
        var courseId = (int)course!["courseId"]!;

        var before = (await db.Query("SP_SelectExam"))[0].Select(e => (int)e["examId"]!).ToHashSet();
        await db.Query("SP_ExamGeneration", new { course = d.Course, numOfTF = d.NumOfTF, numOfMCQ = d.NumOfMCQ, d.ExamDate, d.Duration });
        var exam = (await db.Query("SP_SelectExam"))[0]
            .Where(e => !before.Contains((int)e["examId"]!) && (int)e["courseId"]! == courseId)
            .MaxBy(e => (int)e["examId"]!);
        if (exam == null) return BadRequest(new { error = "The exam was not created." });

        var enrolled = (await db.Query("SP_SelectEnrollment"))[0].Where(e => (int)e["courseId"]! == courseId);
        foreach (var e in enrolled)
            await db.Query("SP_InsertTakes", new { StudentID = e["studentId"], ExamID = exam["examId"] });

        var questions = (await db.Query("SP_Web_ExamQuestions", new { ExamID = exam["examId"] }))[0];
        return Ok(new { examId = exam["examId"], questionIds = questions.Select(q => q["questionId"]) });
    }

    //[HttpPost("exams/{examId}/publish"), Authorize(Roles = "Instructor")]
    //public async Task<IActionResult> Publish(int examId)
    //{
    //    var course = (int?)(await ExamInfo(examId))?["courseId"];
    //    if (!await Teaches(course)) return Forbid();
    //    foreach (var e in (await db.Query("SP_SelectEnrollment"))[0].Where(e => (int)e["courseId"]! == course))
    //    {
    //        var info = await db.One("SP_Web_ExamInfo", new { ExamID = examId, StudentID = e["studentId"] });
    //        if (!(bool)info!["assigned"]!) await db.Query("SP_InsertTakes", new { StudentID = e["studentId"], ExamID = examId });
    //    }
    //    return NoContent();
    //}

    [HttpPost("exams/{examId}/students/{studentId}"), Authorize(Roles = "Instructor")]
    public async Task<IActionResult> AssignStudent(int examId, int studentId)
    {
        if (!await Teaches((int?)(await ExamInfo(examId))?["courseId"])) return Forbid();
        await db.Proc("SP_InsertTakes", new { StudentID = studentId, ExamID = examId });
        return NoContent();
    }

    // Students get the questions WITHOUT IsCorrect, and only for exams assigned to them
    [HttpGet("exams/{examId}"), Authorize(Roles = "Student")]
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

    [HttpPost("exams/{examId}/submit"), Authorize(Roles = "Student")]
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

    [HttpGet("exams/{examId}/result"), Authorize(Roles = "Student")]
    public async Task<IActionResult> Result(int examId)
    {
        var id = UserId;
        var r = await db.Database.SqlQuery<ExamResultDto>($"EXEC dbo.SP_ExamCorrection @StudentID={id}, @ExamID={examId}").ToListAsync();
        return Ok(r.FirstOrDefault());
    }
}
