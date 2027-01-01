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
public class QuestionsController(ITIContext db) : ApiControllerBase
{
    Task<bool> Teaches(int? course) => db.Teaches(UserId, course);

    [HttpPost("questions")]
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

    [HttpDelete("questions/{id}")]
    public async Task<IActionResult> DeleteQuestion(int id) {
        var q = (await db.Query("SP_SelectQuestion"))[0].FirstOrDefault(x => (int)x["questionId"]! == id);
        if (q == null) return NotFound();
        if (!await Teaches((int)q["courseId"]!)) return Forbid();
        await db.Proc("SP_DeleteQuestion", new { QuestionID = id }); return NoContent(); }
}
