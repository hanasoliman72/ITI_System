CREATE OR ALTER PROC [dbo].[SP_ExamAnswer]
    @ExamID INT,
    @StudentID INT,
    @Answers dbo.AnswerList READONLY
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        IF @StudentID IS NULL
            THROW 50141, 'Student does not exist.', 1;

        IF NOT EXISTS (SELECT 1 FROM Exam WHERE ExamID = @ExamID)
            THROW 50142, 'Exam does not exist.', 1;

        IF EXISTS (
            SELECT 1
            FROM Answers
            WHERE StudentID = @StudentID
              AND ExamID = @ExamID
        )
            THROW 50143, 'Exam already submitted.', 1;

        IF EXISTS (
            SELECT 1
            FROM @Answers A
            LEFT JOIN Includes I
                ON A.QuestionID = I.QuestionID
                AND I.ExamID = @ExamID
            WHERE I.QuestionID IS NULL
        )
            THROW 50140, 'Invalid Question for this Exam.', 1;

        
        INSERT INTO Answers
        (
            StudentID, ExamID, QuestionID,
            ChoiceNumber, IsCorrect, Mark
        )
        SELECT
            @StudentID,
            @ExamID,
            A.QuestionID,
            A.ChoiceNumber,
            CASE WHEN C.IsCorrect = 1 THEN 1 ELSE 0 END,
            CASE WHEN C.IsCorrect = 1 THEN Q.Mark ELSE 0 END
        FROM @Answers A
        JOIN Question Q
            ON Q.QuestionID = A.QuestionID
        LEFT JOIN Choice C
            ON C.QuestionID   = A.QuestionID
           AND C.ChoiceNumber = A.ChoiceNumber;

      
        UPDATE Takes
        SET Mark = (SELECT SUM(Mark)
                    FROM Answers
                    WHERE StudentID = @StudentID AND ExamID = @ExamID)
        WHERE StudentID = @StudentID AND ExamID = @ExamID;

        COMMIT TRANSACTION;

        -- Result
        SELECT
            'Answers Saved Successfully' AS Result;

    END TRY
    BEGIN CATCH

        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        THROW;

    END CATCH
END;