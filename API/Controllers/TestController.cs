using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Test_ITI.Models;
using Test_ITI.DTOs;

namespace Test_ITI.Controllers
{
	[Route("api/[controller]")]
	[ApiController]
	public class TestController : ControllerBase
	{
		private readonly ITIContext _context;

		public TestController(ITIContext context)
		{
			_context = context;
		}

		[HttpGet("students")]
		public async Task<IActionResult> GetStudents()
		{
			var students = await _context.Database
				.SqlQuery<StudentDTO>(
					$"EXEC dbo.SP_SelectStudent")
				.ToListAsync();

			return Ok(students);
		}
	}
}