-- 3.Report that takes instructor ID and returns the names of the courses
-- he teaches and the number of students per course
CREATE OR ALTER PROCEDURE Report_Instructor_Courses @InstructorID INT
WITH ENCRYPTION
AS
    SELECT C.Name AS CourseName,
           COUNT(E.StudentID) AS StudentsCount
    FROM Teaches T
    JOIN Course C
        ON T.CourseID = C.CourseID
    LEFT JOIN Enrollment E
        ON C.CourseID = E.CourseID
    WHERE T.InstructorID = @InstructorID
    GROUP BY C.CourseID, C.Name
    ORDER BY C.CourseID;
