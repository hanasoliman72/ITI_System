using System;
using System.Collections.Generic;

namespace ITI_SYSTEM.Models;

public partial class Take
{
    public int StudentId { get; set; }

    public int ExamId { get; set; }

    public decimal? Mark { get; set; }

    public virtual ICollection<Answer> Answers { get; set; } = new List<Answer>();

    public virtual Exam Exam { get; set; } = null!;

    public virtual Student Student { get; set; } = null!;
}
