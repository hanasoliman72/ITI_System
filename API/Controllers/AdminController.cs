using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Test_ITI.Data;
using Test_ITI.DTOs;
using Test_ITI.Models;

namespace Test_ITI.Controllers;

[ApiController, Route("api/admin"), Authorize(Roles = "Admin")]
public class AdminController(ITIContext db) : ControllerBase
{
    async Task<IActionResult> Run(string proc, object args) => Ok(new { result = await db.Proc(proc, args) });

    [HttpGet("branches")] public async Task<IActionResult> Branches() => Ok(await db.Branches.Select(b => new { b.BranchId, b.Name, b.Location, b.Phone }).ToListAsync());
    [HttpPost("branches")] public Task<IActionResult> AddBranch(BranchDto d) => Run("SP_InsertBranch", d);
    [HttpPut("branches/{id}")] public Task<IActionResult> EditBranch(int id, BranchDto d) => Run("SP_UpdateBranch", new { BranchID = id, d.Name, d.Location, d.Phone });
    [HttpDelete("branches/{id}")] public Task<IActionResult> DelBranch(int id) => Run("SP_DeleteBranch", new { BranchID = id });

    [HttpGet("departments")] public async Task<IActionResult> Departments() => Ok(await db.Departments.Select(x => new { x.DeptId, x.Name, x.Description }).ToListAsync());
    [HttpPost("departments")] public Task<IActionResult> AddDept(DepartmentDto d) => Run("SP_InsertDepartment", d);
    [HttpPut("departments/{id}")] public Task<IActionResult> EditDept(int id, DepartmentDto d) => Run("SP_UpdateDepartment", new { DeptID = id, d.Name, d.Description });
    [HttpDelete("departments/{id}")] public Task<IActionResult> DelDept(int id) => Run("SP_DeleteDepartment", new { DeptID = id });
    [HttpPost("department-branches")] public Task<IActionResult> Link(DeptBranchDto d) => Run("SP_InsertDepartment_Branch", d);
    [HttpDelete("department-branches")] public Task<IActionResult> Unlink(DeptBranchDto d) => Run("SP_DeleteDepartment_Branch", d);
    [HttpGet("department-branches")] public async Task<IActionResult> Links() => Ok(await db.DepartmentBranches.Select(x => new { x.DeptId, x.BranchId }).ToListAsync());

    [HttpGet("courses")] public async Task<IActionResult> Courses() => Ok(await db.Courses.Select(c => new { c.CourseId, c.Name, c.Description, c.DurationHours, c.MaxDegree, c.MinDegree }).ToListAsync());
    [HttpPost("courses")] public Task<IActionResult> AddCourse(CourseDto d) => Run("SP_InsertCourse", d);
    [HttpPut("courses/{id}")] public Task<IActionResult> EditCourse(int id, CourseDto d) => Run("SP_UpdateCourse", new { CourseID = id, d.Name, d.Description, d.DurationHours, d.MaxDegree, d.MinDegree });
    [HttpDelete("courses/{id}")] public Task<IActionResult> DelCourse(int id) => Run("SP_DeleteCourse", new { CourseID = id });

    [HttpPost("topics")] public Task<IActionResult> AddTopic(TopicDto d) => Run("SP_InsertTopic", d);
    [HttpDelete("topics/{id}")] public Task<IActionResult> DelTopic(int id) => Run("SP_DeleteTopic", new { TopicID = id });
    [HttpPost("teaches")] public Task<IActionResult> Assign(TeachDto d) => Run("SP_InsertTeaches", d);
    [HttpPost("enrollments")] public Task<IActionResult> Enroll(EnrollDto d) => Run("SP_InsertEnrollment", d);
    [HttpPut("enrollments/{studentId}/{courseId}")] public Task<IActionResult> Grade(int studentId, int courseId, GradeDto d) => Run("SP_UpdateEnrollment", new { StudentID = studentId, CourseID = courseId, d.Grade });
}
