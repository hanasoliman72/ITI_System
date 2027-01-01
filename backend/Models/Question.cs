using System;
using System.Collections.Generic;

namespace ITI_SYSTEM.Models;

public partial class Question
{
    public int QuestionId { get; set; }

    public string Text { get; set; } = null!;

    public decimal Mark { get; set; }

    public string Type { get; set; } = null!;

    public int CourseId { get; set; }

    public virtual ICollection<Choice> Choices { get; set; } = new List<Choice>();

    public virtual Course Course { get; set; } = null!;

    public virtual ICollection<Include> Includes { get; set; } = new List<Include>();
}
