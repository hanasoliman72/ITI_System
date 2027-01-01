using System;
using System.Collections.Generic;

namespace ITI_SYSTEM.Models;

public partial class Answer
{
    public int Id { get; set; }

    public int StudentId { get; set; }

    public int ExamId { get; set; }

    public int QuestionId { get; set; }

    public int? ChoiceNumber { get; set; }

    public bool? IsCorrect { get; set; }

    public decimal? Mark { get; set; }

    public virtual Choice? Choice { get; set; }

    public virtual Include Include { get; set; } = null!;

    public virtual Take Take { get; set; } = null!;
}
