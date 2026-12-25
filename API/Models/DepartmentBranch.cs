using System;
using System.Collections.Generic;

namespace Test_ITI.Models;

public partial class DepartmentBranch
{
    public int BranchId { get; set; }

    public int DeptId { get; set; }

    public virtual Branch Branch { get; set; } = null!;

    public virtual Department Dept { get; set; } = null!;

    public virtual ICollection<Instructor> Instructors { get; set; } = new List<Instructor>();

    public virtual ICollection<Student> Students { get; set; } = new List<Student>();

    public virtual ICollection<Teach> Teaches { get; set; } = new List<Teach>();
}
