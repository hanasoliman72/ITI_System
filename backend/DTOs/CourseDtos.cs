namespace ITI_SYSTEM.DTOs;

public record CourseDto(string Name, string? Description, int DurationHours, int MaxDegree, int MinDegree);
public record TopicDto(string Name, int CourseID);
public record TeachDto(int CourseID, int BranchID, int DeptID, int InstructorID);
public record EnrollDto(int StudentID, int CourseID);
public record GradeDto(decimal Grade);
