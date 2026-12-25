using System;
using System.Collections.Generic;

namespace Test_ITI.Models;

public partial class Choice
{
    public int QuestionId { get; set; }

    public int ChoiceNumber { get; set; }

    public string Text { get; set; } = null!;

    public bool IsCorrect { get; set; }

    public virtual ICollection<Answer> Answers { get; set; } = new List<Answer>();

    public virtual Question Question { get; set; } = null!;
}
