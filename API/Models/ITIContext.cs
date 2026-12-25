using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;

namespace Test_ITI.Models;

public partial class ITIContext : DbContext
{
    public ITIContext(DbContextOptions<ITIContext> options)
        : base(options)
    {
    }

    public virtual DbSet<Answer> Answers { get; set; }

    public virtual DbSet<Branch> Branches { get; set; }

    public virtual DbSet<Choice> Choices { get; set; }

    public virtual DbSet<Course> Courses { get; set; }

    public virtual DbSet<Department> Departments { get; set; }

    public virtual DbSet<DepartmentBranch> DepartmentBranches { get; set; }

    public virtual DbSet<Enrollment> Enrollments { get; set; }

    public virtual DbSet<Exam> Exams { get; set; }

    public virtual DbSet<Include> Includes { get; set; }

    public virtual DbSet<Instructor> Instructors { get; set; }

    public virtual DbSet<Question> Questions { get; set; }

    public virtual DbSet<Student> Students { get; set; }

    public virtual DbSet<Take> Takes { get; set; }

    public virtual DbSet<Teach> Teaches { get; set; }

    public virtual DbSet<Topic> Topics { get; set; }

    public virtual DbSet<VwStudentGpa> VwStudentGpas { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {

        modelBuilder.Entity<Answer>(entity =>
        {
            entity.HasIndex(e => new { e.StudentId, e.ExamId, e.QuestionId }, "UQ_Answers_Student_Exam_Question").IsUnique();

            entity.Property(e => e.Id).HasColumnName("ID");
            entity.Property(e => e.ExamId).HasColumnName("ExamID");
            entity.Property(e => e.Mark).HasColumnType("decimal(5, 2)");
            entity.Property(e => e.QuestionId).HasColumnName("QuestionID");
            entity.Property(e => e.StudentId).HasColumnName("StudentID");

            entity.HasOne(d => d.Choice).WithMany(p => p.Answers)
                .HasForeignKey(d => new { d.QuestionId, d.ChoiceNumber })
                .HasConstraintName("FK_Answers_Question_Choice");

            entity.HasOne(d => d.Include).WithMany(p => p.Answers)
                .HasForeignKey(d => new { d.QuestionId, d.ExamId })
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Answers_Includes");

            entity.HasOne(d => d.Take).WithMany(p => p.Answers)
                .HasForeignKey(d => new { d.StudentId, d.ExamId })
                .HasConstraintName("FK_Answers_Takes");
        });

        modelBuilder.Entity<Branch>(entity =>
        {
            entity.ToTable("Branch");

            entity.Property(e => e.BranchId).HasColumnName("BranchID");
            entity.Property(e => e.Location)
                .HasMaxLength(200)
                .IsUnicode(false);
            entity.Property(e => e.Name)
                .HasMaxLength(100)
                .IsUnicode(false);
            entity.Property(e => e.Phone)
                .HasMaxLength(20)
                .IsUnicode(false);
        });

        modelBuilder.Entity<Choice>(entity =>
        {
            entity.HasKey(e => new { e.QuestionId, e.ChoiceNumber });

            entity.ToTable("Choice");

            entity.HasIndex(e => e.QuestionId, "UX_Choice_OneCorrect")
                .IsUnique()
                .HasFilter("([IsCorrect]=(1))");

            entity.Property(e => e.QuestionId).HasColumnName("QuestionID");
            entity.Property(e => e.Text)
                .HasMaxLength(300)
                .IsUnicode(false);

            entity.HasOne(d => d.Question).WithOne(p => p.Choice)
                .HasForeignKey<Choice>(d => d.QuestionId)
                .HasConstraintName("FK_Choice_Question");
        });

        modelBuilder.Entity<Course>(entity =>
        {
            entity.ToTable("Course");

            entity.Property(e => e.CourseId).HasColumnName("CourseID");
            entity.Property(e => e.Description)
                .HasMaxLength(500)
                .IsUnicode(false);
            entity.Property(e => e.Name)
                .HasMaxLength(100)
                .IsUnicode(false);
        });

        modelBuilder.Entity<Department>(entity =>
        {
            entity.HasKey(e => e.DeptId);

            entity.ToTable("Department");

            entity.Property(e => e.DeptId).HasColumnName("DeptID");
            entity.Property(e => e.Description)
                .HasMaxLength(500)
                .IsUnicode(false);
            entity.Property(e => e.Name)
                .HasMaxLength(100)
                .IsUnicode(false);
        });

        modelBuilder.Entity<DepartmentBranch>(entity =>
        {
            entity.HasKey(e => new { e.DeptId, e.BranchId });

            entity.ToTable("Department_Branch");

            entity.Property(e => e.DeptId).HasColumnName("DeptID");
            entity.Property(e => e.BranchId).HasColumnName("BranchID");

            entity.HasOne(d => d.Branch).WithMany(p => p.DepartmentBranches)
                .HasForeignKey(d => d.BranchId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_B_Department_Branch");

            entity.HasOne(d => d.Dept).WithMany(p => p.DepartmentBranches)
                .HasForeignKey(d => d.DeptId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_D_Department_Branch");
        });

        modelBuilder.Entity<Enrollment>(entity =>
        {
            entity.HasKey(e => new { e.StudentId, e.CourseId });

            entity.ToTable("Enrollment");

            entity.Property(e => e.StudentId).HasColumnName("StudentID");
            entity.Property(e => e.CourseId).HasColumnName("CourseID");
            entity.Property(e => e.Grade).HasColumnType("decimal(5, 2)");

            entity.HasOne(d => d.Course).WithMany(p => p.Enrollments)
                .HasForeignKey(d => d.CourseId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Enrollment_Course");

            entity.HasOne(d => d.Student).WithMany(p => p.Enrollments)
                .HasForeignKey(d => d.StudentId)
                .HasConstraintName("FK_Enrollment_Student");
        });

        modelBuilder.Entity<Exam>(entity =>
        {
            entity.ToTable("Exam");

            entity.Property(e => e.ExamId).HasColumnName("ExamID");
            entity.Property(e => e.CourseId).HasColumnName("CourseID");
            entity.Property(e => e.ExamDate).HasColumnType("datetime");
            entity.Property(e => e.NumOfMcq).HasColumnName("NumOfMCQ");
            entity.Property(e => e.NumOfTf).HasColumnName("NumOfTF");
            entity.Property(e => e.TotalMark).HasColumnType("decimal(5, 2)");

            entity.HasOne(d => d.Course).WithMany(p => p.Exams)
                .HasForeignKey(d => d.CourseId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Exam_Course");
        });

        modelBuilder.Entity<Include>(entity =>
        {
            entity.HasKey(e => new { e.QuestionId, e.ExamId });

            entity.Property(e => e.QuestionId).HasColumnName("QuestionID");
            entity.Property(e => e.ExamId).HasColumnName("ExamID");

            entity.HasOne(d => d.Exam).WithMany(p => p.Includes)
                .HasForeignKey(d => d.ExamId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Includes_Exam");

            entity.HasOne(d => d.Question).WithMany(p => p.Includes)
                .HasForeignKey(d => d.QuestionId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Includes_Question");
        });

        modelBuilder.Entity<Instructor>(entity =>
        {
            entity.ToTable("Instructor");

            entity.HasIndex(e => e.Email, "UQ_Instructor_Email").IsUnique();

            entity.Property(e => e.InstructorId).HasColumnName("InstructorID");
            entity.Property(e => e.BranchId).HasColumnName("BranchID");
            entity.Property(e => e.Degree)
                .HasMaxLength(50)
                .IsUnicode(false);
            entity.Property(e => e.DeptId).HasColumnName("DeptID");
            entity.Property(e => e.Email)
                .HasMaxLength(100)
                .IsUnicode(false);
            entity.Property(e => e.Fname)
                .HasMaxLength(50)
                .IsUnicode(false);
            entity.Property(e => e.Gender)
                .HasMaxLength(10)
                .IsUnicode(false);
            entity.Property(e => e.HashPassword)
                .HasMaxLength(255)
                .IsUnicode(false);
            entity.Property(e => e.Lname)
                .HasMaxLength(50)
                .IsUnicode(false);
            entity.Property(e => e.Phone)
                .HasMaxLength(20)
                .IsUnicode(false);
            entity.Property(e => e.Salary).HasColumnType("decimal(10, 2)");

            entity.HasOne(d => d.DepartmentBranch).WithMany(p => p.Instructors)
                .HasForeignKey(d => new { d.DeptId, d.BranchId })
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Instructor_Department_Branch");
        });

        modelBuilder.Entity<Question>(entity =>
        {
            entity.ToTable("Question");

            entity.Property(e => e.QuestionId).HasColumnName("QuestionID");
            entity.Property(e => e.CourseId).HasColumnName("CourseID");
            entity.Property(e => e.Mark).HasColumnType("decimal(5, 2)");
            entity.Property(e => e.Text)
                .HasMaxLength(500)
                .IsUnicode(false);
            entity.Property(e => e.Type)
                .HasMaxLength(3)
                .IsUnicode(false);

            entity.HasOne(d => d.Course).WithMany(p => p.Questions)
                .HasForeignKey(d => d.CourseId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Question_Course");
        });

        modelBuilder.Entity<Student>(entity =>
        {
            entity.ToTable("Student");

            entity.HasIndex(e => e.Email, "UQ_Student_Email").IsUnique();

            entity.Property(e => e.StudentId).HasColumnName("StudentID");
            entity.Property(e => e.Address)
                .HasMaxLength(200)
                .IsUnicode(false);
            entity.Property(e => e.Age).HasComputedColumnSql("(datediff(year,[BirthDate],getdate())-case when dateadd(year,datediff(year,[BirthDate],getdate()),[BirthDate])>CONVERT([date],getdate()) then (1) else (0) end)", false);
            entity.Property(e => e.BranchId).HasColumnName("BranchID");
            entity.Property(e => e.DeptId).HasColumnName("DeptID");
            entity.Property(e => e.Email)
                .HasMaxLength(100)
                .IsUnicode(false);
            entity.Property(e => e.Faculty)
                .HasMaxLength(100)
                .IsUnicode(false);
            entity.Property(e => e.Fname)
                .HasMaxLength(50)
                .IsUnicode(false);
            entity.Property(e => e.Gender)
                .HasMaxLength(10)
                .IsUnicode(false);
            entity.Property(e => e.HashPassword)
                .HasMaxLength(255)
                .IsUnicode(false);
            entity.Property(e => e.Lname)
                .HasMaxLength(50)
                .IsUnicode(false);
            entity.Property(e => e.Phone)
                .HasMaxLength(20)
                .IsUnicode(false);

            entity.HasOne(d => d.DepartmentBranch).WithMany(p => p.Students)
                .HasForeignKey(d => new { d.DeptId, d.BranchId })
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Student_Department_Branch");
        });

        modelBuilder.Entity<Take>(entity =>
        {
            entity.HasKey(e => new { e.StudentId, e.ExamId });

            entity.Property(e => e.StudentId).HasColumnName("StudentID");
            entity.Property(e => e.ExamId).HasColumnName("ExamID");
            entity.Property(e => e.Mark).HasColumnType("decimal(5, 2)");

            entity.HasOne(d => d.Exam).WithMany(p => p.Takes)
                .HasForeignKey(d => d.ExamId)
                .HasConstraintName("FK_Takes_Exam");

            entity.HasOne(d => d.Student).WithMany(p => p.Takes)
                .HasForeignKey(d => d.StudentId)
                .HasConstraintName("FK_Takes_Student");
        });

        modelBuilder.Entity<Teach>(entity =>
        {
            entity.HasKey(e => new { e.CourseId, e.BranchId, e.DeptId });

            entity.Property(e => e.CourseId).HasColumnName("CourseID");
            entity.Property(e => e.BranchId).HasColumnName("BranchID");
            entity.Property(e => e.DeptId).HasColumnName("DeptID");
            entity.Property(e => e.InstructorId).HasColumnName("InstructorID");

            entity.HasOne(d => d.Course).WithMany(p => p.Teaches)
                .HasForeignKey(d => d.CourseId)
                .HasConstraintName("FK_Teaches_Course");

            entity.HasOne(d => d.Instructor).WithMany(p => p.Teaches)
                .HasForeignKey(d => d.InstructorId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Teaches_Instructor");

            entity.HasOne(d => d.DepartmentBranch).WithMany(p => p.Teaches)
                .HasForeignKey(d => new { d.DeptId, d.BranchId })
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Teaches_Department_Branch");
        });

        modelBuilder.Entity<Topic>(entity =>
        {
            entity.ToTable("Topic");

            entity.Property(e => e.TopicId).HasColumnName("TopicID");
            entity.Property(e => e.CourseId).HasColumnName("CourseID");
            entity.Property(e => e.Name)
                .HasMaxLength(100)
                .IsUnicode(false);

            entity.HasOne(d => d.Course).WithMany(p => p.Topics)
                .HasForeignKey(d => d.CourseId)
                .HasConstraintName("FK_Topic_Course");
        });

        modelBuilder.Entity<VwStudentGpa>(entity =>
        {
            entity
                .HasNoKey()
                .ToView("vw_StudentGPA");

            entity.Property(e => e.Gpa)
                .HasColumnType("decimal(3, 2)")
                .HasColumnName("GPA");
            entity.Property(e => e.StudentId).HasColumnName("StudentID");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
