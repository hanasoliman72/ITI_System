using System;
using System.Collections.Generic;

namespace Test_ITI.Models;

public partial class Branch
{
    public int BranchId { get; set; }

    public string Name { get; set; } = null!;

    public string? Location { get; set; }

    public string? Phone { get; set; }

    public virtual ICollection<DepartmentBranch> DepartmentBranches { get; set; } = new List<DepartmentBranch>();
}
