using System;
using System.Collections.Generic;

namespace ITI_SYSTEM.Models;

public partial class Student
{
    public int StudentId { get; set; }

    public int DeptId { get; set; }

    public int BranchId { get; set; }

    public string Fname { get; set; } = null!;

    public string Lname { get; set; } = null!;

    public string Email { get; set; } = null!;

    public string HashPassword { get; set; } = null!;

    public string? Phone { get; set; }

    public string? Address { get; set; }

    public string Gender { get; set; } = null!;

    public DateOnly? BirthDate { get; set; }

    public string? Faculty { get; set; }

    public int? Age { get; set; }

    public virtual DepartmentBranch DepartmentBranch { get; set; } = null!;

    public virtual ICollection<Enrollment> Enrollments { get; set; } = new List<Enrollment>();

    public virtual ICollection<Take> Takes { get; set; } = new List<Take>();
}
