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

[ApiController, Route("api/admin"), Authorize(Roles = "Admin")]
public class CoursesController(ITIContext db) : ApiControllerBase
{
    async Task<IActionResult> Run(string proc, object args) => Ok(new { result = await db.Proc(proc, args) });

    [HttpPost("courses")] public Task<IActionResult> AddCourse(CourseDto d) => Run("SP_InsertCourse", d);
    [HttpPut("courses/{id}")] public Task<IActionResult> EditCourse(int id, CourseDto d) => Run("SP_UpdateCourse", new { CourseID = id, d.Name, d.Description, d.DurationHours, d.MaxDegree, d.MinDegree });
    [HttpDelete("courses/{id}")] public Task<IActionResult> DelCourse(int id) => Run("SP_DeleteCourse", new { CourseID = id });
}
