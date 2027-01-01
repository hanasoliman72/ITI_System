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

[ApiController, Route("api/portal"), Authorize(Roles = "Admin,Instructor")]
public class AnswersController(ITIContext db) : ApiControllerBase
{
    [HttpGet("exams/{examId}/students/{studentId}/answers")]
    public async Task<IActionResult> Answers(int examId, int studentId)
    {
        if (!User.IsInRole("Admin"))
        {
            var exam = await db.One("SP_Web_ExamInfo", new { ExamID = examId, StudentID = studentId });
            if (exam == null || !await db.Teaches(UserId, (int)exam["courseId"]!)) return Forbid();
        }
        return Ok((await db.Query("Report_Student_Exam", new { examID = examId, studentID = studentId }))[0]);
    }
}
