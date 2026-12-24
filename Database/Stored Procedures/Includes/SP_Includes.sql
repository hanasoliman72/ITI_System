-- SELECT
CREATE OR ALTER PROCEDURE SP_SelectIncludes
AS
BEGIN
    SET NOCOUNT ON;

    SELECT QuestionID, ExamID
    FROM Includes;
END;
GO

-- INSERT
CREATE OR ALTER PROCEDURE SP_InsertIncludes
    @QuestionID INT,
    @ExamID INT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        IF NOT EXISTS (SELECT 1 FROM Exam WHERE ExamID = @ExamID)
            THROW 52201, 'Exam not found.', 1;

        IF EXISTS (SELECT 1 FROM Takes WHERE ExamID = @ExamID)
            THROW 52205, 'This exam has already been taken and cannot be changed.', 1;

        IF NOT EXISTS (SELECT 1
                       FROM Question Q
                       JOIN Exam E ON E.CourseID = Q.CourseID
                       WHERE Q.QuestionID = @QuestionID AND E.ExamID = @ExamID)
            THROW 52205, 'The question does not exist or does not belong to the exam course.', 1;

        IF dbo.fn_QuestionIsReady(@QuestionID) = 0
            THROW 52205, 'The question must have all its choices and exactly one correct choice.', 1;

        BEGIN TRANSACTION;

        INSERT INTO dbo.Includes (QuestionID, ExamID)
        VALUES (@QuestionID, @ExamID);

        EXEC SP_RecalcExam @ExamID;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
        IF ERROR_NUMBER() IN (2601, 2627) THROW 52202, 'This question is already included in this exam.', 1;
        IF ERROR_NUMBER() = 547 THROW 52203, 'Invalid question or exam.', 1;
        THROW;
    END CATCH
END
GO

-- DELETE
CREATE OR ALTER PROCEDURE SP_DeleteIncludes
    @QuestionID INT,
    @ExamID INT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        IF NOT EXISTS (SELECT 1 FROM Includes WHERE QuestionID = @QuestionID AND ExamID = @ExamID)
            THROW 52201, 'Question-exam assignment not found.', 1;

        IF EXISTS (SELECT 1 FROM Takes WHERE ExamID = @ExamID)
            THROW 52205, 'This exam has already been taken and cannot be changed.', 1;

        BEGIN TRANSACTION;

        DELETE FROM Includes
        WHERE QuestionID = @QuestionID AND ExamID = @ExamID;

        EXEC SP_RecalcExam @ExamID;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
        IF ERROR_NUMBER() = 547 THROW 52204, 'Cannot remove this question because student answers reference it.', 1;
        THROW;
    END CATCH
END
GO