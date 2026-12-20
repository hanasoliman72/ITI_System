CREATE OR ALTER PROC [dbo].[SP_ExamCorrection]
    @StudentID INT,
    @ExamID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        DECLARE @ST_Name VARCHAR(100);

        SELECT @ST_Name = CONCAT(Lname,' ',Fname)
        FROM Student
        WHERE StudentID = @StudentID;

        IF @StudentID IS NULL
            THROW 50160, 'Student does not exist.', 1;

        IF NOT EXISTS (SELECT 1 FROM Exam WHERE ExamID = @ExamID)
            THROW 50161, 'Exam does not exist.', 1;

        IF NOT EXISTS (
            SELECT 1 FROM Answers
            WHERE StudentID = @StudentID AND ExamID = @ExamID
        )
            THROW 50162, 'Student has not submitted this exam.', 1;

        SELECT
            @ST_Name AS StudentName,
            @ExamID  AS ExamID,
            SUM(A.Mark) AS StudentScore,
            T.TotalMark,
            CAST(SUM(A.Mark) * 100.0 / NULLIF(T.TotalMark, 0) AS DECIMAL(5,2)) AS Percentage
        FROM Answers A
        CROSS JOIN (
            SELECT SUM(Q.Mark) AS TotalMark
            FROM Includes I
            JOIN Question Q ON Q.QuestionID = I.QuestionID
            WHERE I.ExamID = @ExamID
        ) T
        WHERE A.StudentID = @StudentID
          AND A.ExamID    = @ExamID
        GROUP BY T.TotalMark;

        UPDATE Enrollment
        SET Grade = (
            SELECT SUM(A.Mark)
            FROM Answers A
            WHERE A.StudentID = @StudentID
            AND A.ExamID = @ExamID
        )
        WHERE StudentID = @StudentID
            AND CourseID = (
            SELECT CourseID
            FROM Exam
            WHERE ExamID = @ExamID
        );

    END TRY
    BEGIN CATCH
        THROW;
    END CATCH
END;