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
public class OrganizationController(ITIContext db) : ApiControllerBase
{
    async Task<IActionResult> Run(string proc, object args) => Ok(new { result = await db.Proc(proc, args) });

    [HttpGet("branches")] public async Task<IActionResult> Branches() => Ok((await db.Query("SP_SelectBranch"))[0]);
    [HttpPost("branches")] public Task<IActionResult> AddBranch(BranchDto d) => Run("SP_InsertBranch", d);
    [HttpPut("branches/{id}")] public Task<IActionResult> EditBranch(int id, BranchDto d) => Run("SP_UpdateBranch", new { BranchID = id, d.Name, d.Location, d.Phone });
    [HttpDelete("branches/{id}")] public Task<IActionResult> DelBranch(int id) => Run("SP_DeleteBranch", new { BranchID = id });

    [HttpGet("departments")] public async Task<IActionResult> Departments() => Ok((await db.Query("SP_SelectDepartment"))[0]);
    [HttpPost("departments")] public Task<IActionResult> AddDept(DepartmentDto d) => Run("SP_InsertDepartment", d);
    [HttpPut("departments/{id}")] public Task<IActionResult> EditDept(int id, DepartmentDto d) => Run("SP_UpdateDepartment", new { DeptID = id, d.Name, d.Description });
    [HttpDelete("departments/{id}")] public Task<IActionResult> DelDept(int id) => Run("SP_DeleteDepartment", new { DeptID = id });
    [HttpPost("department-branches")] public Task<IActionResult> Link(DeptBranchDto d) => Run("SP_InsertDepartment_Branch", d);
    [HttpDelete("department-branches")] public Task<IActionResult> Unlink(DeptBranchDto d) => Run("SP_DeleteDepartment_Branch", d);
    [HttpGet("department-branches")] public async Task<IActionResult> Links() => Ok((await db.Query("SP_SelectDepartment_Branch"))[0]);
}
