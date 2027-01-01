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

[ApiController, Route("api"), Authorize]
public class DataController(ITIContext db) : ApiControllerBase
{
    [HttpGet("data")]
    public async Task<IActionResult> Data()
    {
        var r = await db.Query("SP_Web_GetData", new { UserID = UserId, Role });
        return Ok(new { departments = r[0], branches = r[1], students = r[2], instructors = r[3], courses = r[4], topics = r[5], assignments = r[6], enrollments = r[7] });
    }

    [HttpGet("portal/academics")]
    public async Task<IActionResult> Academics()
    {
        var r = await db.Query("SP_Web_Academics", new { UserID = UserId, Role });
        foreach (var q in r[0])
        {
            var choices = r[1].Where(c => Equals(c["question"], q["id"])).ToList();
            q["options"] = choices.Select(c => c["text"]).ToList();
            q["correct"] = choices.FindIndex(c => (bool)c["isCorrect"]!);
        }
        return Ok(new { questions = r[0], exams = r[2], results = r[3], teachers = r[4] });
    }
}
