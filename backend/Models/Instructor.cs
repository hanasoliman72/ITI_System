using System;
using System.Collections.Generic;

namespace ITI_SYSTEM.Models;

public partial class Instructor
{
    public int InstructorId { get; set; }

    public int DeptId { get; set; }

    public int BranchId { get; set; }

    public string Fname { get; set; } = null!;

    public string Lname { get; set; } = null!;

    public string Email { get; set; } = null!;

    public string HashPassword { get; set; } = null!;

    public string? Phone { get; set; }

    public string? Degree { get; set; }

    public string Gender { get; set; } = null!;

    public decimal Salary { get; set; }

    public DateOnly? HireDate { get; set; }

    public virtual DepartmentBranch DepartmentBranch { get; set; } = null!;

    public virtual ICollection<Teach> Teaches { get; set; } = new List<Teach>();
}
