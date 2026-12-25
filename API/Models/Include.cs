using System;
using System.Collections.Generic;

namespace Test_ITI.Models;

public partial class Include
{
    public int QuestionId { get; set; }

    public int ExamId { get; set; }

    public virtual ICollection<Answer> Answers { get; set; } = new List<Answer>();

    public virtual Exam Exam { get; set; } = null!;

    public virtual Question Question { get; set; } = null!;
}
