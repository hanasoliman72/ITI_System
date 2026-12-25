using System;
using System.Collections.Generic;

namespace Test_ITI.Models;

public partial class Teach
{
    public int CourseId { get; set; }

    public int BranchId { get; set; }

    public int DeptId { get; set; }

    public int InstructorId { get; set; }

    public virtual Course Course { get; set; } = null!;

    public virtual DepartmentBranch DepartmentBranch { get; set; } = null!;

    public virtual Instructor Instructor { get; set; } = null!;
}
