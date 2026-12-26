using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Test_ITI.Data;
using Test_ITI.Models;

namespace Test_ITI.Controllers;

[ApiController, Route("api/portal"), Authorize]
public class PortalController(ITIContext db, IConfiguration config) : ControllerBase
{
    int Id => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    string Role => User.FindFirstValue(ClaimTypes.Role)!;

    [HttpGet("me")]
    public async Task<IActionResult> Me()
    {
        if (Role == "Admin")
            return Ok(new { id = "0", role = "Admin", firstName = "System", lastName = "Admin", email = config["Admin:Email"], dept = "", branch = "" });
        var student = Role == "Student";
        var u = student ? await db.One("SP_SelectStudent", new { StudentID = Id }) : await db.One("SP_SelectInstructor", new { InstructorID = Id });
        if (u == null) return Unauthorized();
        return Ok(new { id = $"{Id}", role = Role, firstName = u["fname"], lastName = u["lname"], email = u["email"], dept = $"{u["deptId"]}", branch = $"{u["branchId"]}",
            phone = u["phone"], address = student ? u["address"] : null, faculty = student ? u["faculty"] : null });
    }

    [HttpGet("academics")]
    public async Task<IActionResult> Academics()
    {
        var r = await db.Query("SP_Web_Academics", new { UserID = Id, Role });
        foreach (var q in r[0])
        {
            var choices = r[1].Where(c => Equals(c["question"], q["id"])).ToList();
            q["options"] = choices.Select(c => c["text"]).ToList();
            q["correct"] = choices.FindIndex(c => (bool)c["isCorrect"]!);
        }
        return Ok(new { questions = r[0], exams = r[2], results = r[3], teachers = r[4] });
    }

    [HttpDelete("exams/{id}"), Authorize(Roles = "Instructor")]
    public async Task<IActionResult> DeleteExam(int id)
    {
        await db.Query("SP_Web_DeleteExam", new { ExamID = id, InstructorID = Id });
        return NoContent();
    }
}
