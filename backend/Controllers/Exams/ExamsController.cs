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

[ApiController, Route("api"), Authorize(Roles = "Instructor")]
public class ExamsController(ITIContext db) : ApiControllerBase
{
    Task<bool> Teaches(int? course) => db.Teaches(UserId, course);
    async Task<Dictionary<string, object?>?> ExamInfo(int examId, int grace = 0) =>
        (await db.Query("SP_Web_ExamInfo", new { ExamID = examId, StudentID = UserId, Grace = grace }))[0].FirstOrDefault();

    // Creates the exam with SP_ExamGeneration and assigns it to the enrolled students
    [HttpPost("exams")]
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

    [HttpPost("exams/{examId}/students/{studentId}")]
    public async Task<IActionResult> AssignStudent(int examId, int studentId)
    {
        if (!await Teaches((int?)(await ExamInfo(examId))?["courseId"])) return Forbid();
        await db.Proc("SP_InsertTakes", new { StudentID = studentId, ExamID = examId });
        return NoContent();
    }

    [HttpDelete("portal/exams/{id}")]
    public async Task<IActionResult> DeleteExam(int id)
    {
        await db.Query("SP_Web_DeleteExam", new { ExamID = id, InstructorID = UserId });
        return NoContent();
    }
}
