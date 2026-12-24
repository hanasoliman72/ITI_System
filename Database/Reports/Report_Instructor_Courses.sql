-- 3.Report that takes instructor ID and returns the names of the courses
-- he teaches and the number of students per course
CREATE OR ALTER PROCEDURE Report_Instructor_Courses @InstructorID INT
WITH ENCRYPTION
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        C.CourseID,
        C.Name as CourseName,
        COUNT(S.StudentID) AS StudentsCount,
        CONCAT(I.Fname, ' ', I.Lname) AS InstructorFullName,
        I.InstructorID
    FROM Instructor I
    JOIN Teaches T ON I.InstructorID = T.InstructorID
    JOIN Course C ON T.CourseID = C.CourseID
    LEFT JOIN (
        Enrollment E JOIN Student S 
            ON E.StudentID = S.StudentID
    )
        ON E.CourseID = T.CourseID
        AND S.BranchID = T.BranchID
        AND S.DeptID = T.DeptID
    WHERE I.InstructorID = @InstructorID
    GROUP BY C.CourseID, C.Name, I.InstructorID, I.Fname, I.Lname
    ORDER BY C.CourseID
END;