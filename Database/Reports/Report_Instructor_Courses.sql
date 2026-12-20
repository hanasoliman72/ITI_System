-- 3.Report that takes instructor ID and returns the names of the courses
-- he teaches and the number of students per course
CREATE OR ALTER PROCEDURE Report_Instructor_Courses @InstructorID INT
WITH ENCRYPTION
AS
    SELECT C.Name AS CourseName,
           COUNT(E.StudentID) AS StudentsCount,
           CONCAT(I.Fname,' ',I.Lname) AS InstructorFullName,
           @InstructorID AS InstructorID
    FROM Teaches T
    JOIN Course C
        ON T.CourseID = C.CourseID
    LEFT JOIN Enrollment E
        ON C.CourseID = E.CourseID
    JOIN Instructor I ON T.InstructorID = I.InstructorID
    WHERE T.InstructorID = @InstructorID
    GROUP BY C.CourseID, C.Name, I.Lname, I.Fname
    ORDER BY C.CourseID;
