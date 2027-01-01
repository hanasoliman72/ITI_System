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

public record TopicInput(string Name, int CourseID);

[ApiController, Route("api"), Authorize(Roles = "Admin,Instructor")]
public class TopicsController(ITIContext db) : ApiControllerBase
{
    async Task<bool> CanManage(int? course) => course != null && (User.IsInRole("Admin") || await db.Teaches(UserId, course));
    async Task<int?> TopicCourse(int id) =>
        (int?)(await db.Query("SP_SelectTopic"))[0].FirstOrDefault(t => (int)t["topicId"]! == id)?["courseId"];
    async Task<IActionResult> Run(string proc, object args) { await db.Query(proc, args); return NoContent(); }

    [HttpPost("topics")]
    public async Task<IActionResult> AddTopic(TopicInput d) =>
        await CanManage(d.CourseID) ? await Run("SP_InsertTopic", new { d.Name, d.CourseID }) : Forbid();

    [HttpPut("topics/{id}")]
    public async Task<IActionResult> EditTopic(int id, TopicInput d) =>
        await CanManage(await TopicCourse(id)) && await CanManage(d.CourseID)
            ? await Run("SP_UpdateTopic", new { TopicID = id, d.Name, d.CourseID }) : Forbid();

    [HttpDelete("topics/{id}")]
    public async Task<IActionResult> DeleteTopic(int id) =>
        await CanManage(await TopicCourse(id)) ? await Run("SP_DeleteTopic", new { TopicID = id }) : Forbid();
}
