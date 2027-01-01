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

public record EnrollmentInput(int StudentID, int CourseID, decimal? Grade);

[ApiController, Route("api"), Authorize(Roles = "Admin")]
public class EnrollmentsController(ITIContext db) : ApiControllerBase
{
    async Task<IActionResult> Run(string proc, object args) { await db.Query(proc, args); return NoContent(); }

    [HttpPost("enrollments")]
    public async Task<IActionResult> Enroll(EnrollmentInput d)
    {
        await db.Query("SP_InsertEnrollment", new { d.StudentID, d.CourseID });
        if (d.Grade != null) await db.Query("SP_UpdateEnrollment", new { d.StudentID, d.CourseID, d.Grade });
        return NoContent();
    }

    [HttpDelete("enrollments/{student}-{course}")]
    public Task<IActionResult> Unenroll(int student, int course) => Run("SP_DeleteEnrollment", new { StudentID = student, CourseID = course });
}
