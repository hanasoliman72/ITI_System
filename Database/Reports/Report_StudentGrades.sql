CREATE OR ALTER PROCEDURE Report_StudentGrades
    @StudentID INT
AS
BEGIN
    SELECT 
        s.StudentID,
        s.Fname + ' ' + s.Lname AS StudentName,
        c.Name AS CourseName,
        ISNULL(CAST(e.Grade AS VARCHAR(10)), 'Not Graded Yet') AS StudentGrade,
        c.MaxDegree,
        ISNULL(CAST((e.Grade * 100.0 / NULLIF(c.MaxDegree, 0)) AS DECIMAL(5,2)), 0) AS Percentage
    FROM Student s
    INNER JOIN Enrollment e ON s.StudentID = e.StudentID
    INNER JOIN Course c ON e.CourseID = c.CourseID
    WHERE s.StudentID = @StudentID;
END