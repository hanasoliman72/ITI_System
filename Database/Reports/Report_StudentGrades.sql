CREATE OR ALTER PROCEDURE Report_StudentGrades
    @StudentID INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 
        s.StudentID,
        s.Fname + ' ' + s.Lname AS StudentName,
        c.Name AS CourseName,
        ISNULL(CAST(e.Grade AS VARCHAR(10)), 'Not Graded Yet') AS StudentGrade,
        c.MaxDegree,
        ISNULL(CAST((e.Grade * 100.0 / NULLIF(c.MaxDegree, 0)) AS DECIMAL(5,2)), 0) AS Percentage,
        g.GPA
    FROM Student s
    INNER JOIN Enrollment e ON s.StudentID = e.StudentID
    INNER JOIN Course c ON e.CourseID = c.CourseID
    LEFT JOIN vw_StudentGPA g ON g.StudentID = @StudentID
    WHERE s.StudentID = @StudentID;
END