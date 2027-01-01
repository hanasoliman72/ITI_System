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

[ApiController, Route("api/instructors"), Authorize(Roles = "Admin")]
public class InstructorsController(ITIContext db) : ApiControllerBase
{
    [HttpGet]
    public async Task<IActionResult> All() => Ok(await db.Database.SqlQuery<InstructorDto>($"EXEC dbo.SP_SelectInstructor").ToListAsync());

    [HttpPost]
    public async Task<IActionResult> Create(InstructorCreateDto d) => Ok(new { id = await db.Proc("SP_InsertInstructor", new {
        d.DeptID, d.BranchID, d.Fname, d.Lname, d.Email, HashPassword = new PasswordHasher<object>().HashPassword(new(), d.Password),
        d.Phone, d.Degree, d.Gender, d.Salary, d.HireDate }) });

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, InstructorUpdateDto d)
    {
        await db.Proc("SP_UpdateInstructor", new { InstructorID = id, d.DeptID, d.BranchID, d.Fname, d.Lname, d.Email,
            d.Phone, d.Degree, d.Gender, d.Salary, d.HireDate });
        return NoContent();
    }

    [HttpPut("{id}/password")]
    public async Task<IActionResult> Password(int id, PasswordDto d)
    {
        var i = await db.Instructors.FindAsync(id);
        if (i == null) return NotFound();
        i.HashPassword = new PasswordHasher<object>().HashPassword(new(), d.Password);
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id) { await db.Proc("SP_DeleteInstructor", new { InstructorID = id }); return NoContent(); }
}
