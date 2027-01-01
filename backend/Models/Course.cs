using System;
using System.Collections.Generic;

namespace ITI_SYSTEM.Models;

public partial class Course
{
    public int CourseId { get; set; }

    public string Name { get; set; } = null!;

    public string? Description { get; set; }

    public int DurationHours { get; set; }

    public int? MaxDegree { get; set; }

    public int? MinDegree { get; set; }

    public virtual ICollection<Enrollment> Enrollments { get; set; } = new List<Enrollment>();

    public virtual ICollection<Exam> Exams { get; set; } = new List<Exam>();

    public virtual ICollection<Question> Questions { get; set; } = new List<Question>();

    public virtual ICollection<Teach> Teaches { get; set; } = new List<Teach>();

    public virtual ICollection<Topic> Topics { get; set; } = new List<Topic>();
}
