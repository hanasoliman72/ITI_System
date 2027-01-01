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

[ApiController, Route("api"), Authorize(Roles = "Admin")]
public class AssignmentsController(ITIContext db) : ApiControllerBase
{
    async Task<IActionResult> RunOk(string proc, object args) => Ok(new { result = await db.Proc(proc, args) });
    async Task<IActionResult> Run(string proc, object args) { await db.Query(proc, args); return NoContent(); }

    [HttpPost("admin/teaches")] public Task<IActionResult> Assign(TeachDto d) => RunOk("SP_InsertTeaches", d);

    [HttpDelete("teaches/{course}-{branch}-{dept}")]
    public Task<IActionResult> Unassign(int course, int branch, int dept) =>
        Run("SP_DeleteTeaches", new { CourseID = course, BranchID = branch, DeptID = dept });
}
