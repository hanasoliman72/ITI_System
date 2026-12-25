using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Test_ITI.Data;
using Test_ITI.DTOs;
using Test_ITI.Models;

namespace Test_ITI.Controllers;

[ApiController, Route("api/[controller]")]
public class StudentController(ITIContext db) : ControllerBase
{
    [HttpGet("students"), Authorize(Roles = "Admin,Instructor")]
    public async Task<IActionResult> GetStudents() =>
        Ok(await db.Database.SqlQuery<StudentDTO>($"EXEC dbo.SP_SelectStudent").ToListAsync());

    [HttpGet("me"), Authorize(Roles = "Student")]
    public async Task<IActionResult> Me()
    {
        var id = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var list = await db.Database.SqlQuery<StudentDTO>($"EXEC dbo.SP_SelectStudent @StudentID={id}").ToListAsync();
        return list.Count == 0 ? NotFound() : Ok(list[0]);
    }

    [HttpPost, Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create(StudentCreateDto d) => Ok(new
    {
        id = await db.Proc("SP_InsertStudent", new
        {
            d.DeptID,
            d.BranchID,
            d.Fname,
            d.Lname,
            d.Email,
            HashPassword = new PasswordHasher<object>().HashPassword(new(), d.Password),
            d.Phone,
            d.Address,
            d.Faculty,
            d.Gender,
            d.BirthDate
        })
    });

    [HttpPut("{id}"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(int id, StudentUpdateDto d)
    {
        await db.Proc("SP_UpdateStudent", new
        {
            StudentID = id,
            d.DeptID,
            d.BranchID,
            d.Fname,
            d.Lname,
            d.Email,
            d.Phone,
            d.Address,
            d.Faculty,
            d.Gender,
            d.BirthDate
        });
        return NoContent();
    }

    [HttpPut("{id}/password"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> Password(int id, PasswordDto d)
    {
        var s = await db.Students.FindAsync(id);
        if (s == null) return NotFound();
        s.HashPassword = new PasswordHasher<object>().HashPassword(new(), d.Password);
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id) 
    { 
        await db.Proc("SP_DeleteStudent", new { StudentID = id }); return NoContent(); 
    }
}
