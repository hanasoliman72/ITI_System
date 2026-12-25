using System;
using System.Collections.Generic;

namespace Test_ITI.Models;

public partial class Question
{
    public int QuestionId { get; set; }

    public string Text { get; set; } = null!;

    public decimal Mark { get; set; }

    public string Type { get; set; } = null!;

    public int CourseId { get; set; }

    public virtual Choice? Choice { get; set; }

    public virtual Course Course { get; set; } = null!;

    public virtual ICollection<Include> Includes { get; set; } = new List<Include>();
}
