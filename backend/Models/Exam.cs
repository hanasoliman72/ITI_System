using System;
using System.Collections.Generic;

namespace ITI_SYSTEM.Models;

public partial class Exam
{
    public int ExamId { get; set; }

    public DateTime ExamDate { get; set; }

    public int Duration { get; set; }

    public decimal? TotalMark { get; set; }

    public int NumOfMcq { get; set; }

    public int NumOfTf { get; set; }

    public int CourseId { get; set; }

    public virtual Course Course { get; set; } = null!;

    public virtual ICollection<Include> Includes { get; set; } = new List<Include>();

    public virtual ICollection<Take> Takes { get; set; } = new List<Take>();
}
