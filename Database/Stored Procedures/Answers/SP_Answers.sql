----------------------------------------------------Answers----------------------------------------------------
-- SELECT
DROP PROCEDURE IF EXISTS SP_SelectAnswers;
GO
CREATE OR ALTER PROCEDURE SP_SelectAnswers
AS
BEGIN
    SET NOCOUNT ON;

    SELECT ID, StudentID, ExamID, QuestionID,
           ChoiceNumber, IsCorrect, Mark
    FROM Answers;
END;
GO

-- INSERT
DROP PROCEDURE IF EXISTS SP_InsertAnswer;
GO
CREATE OR ALTER PROCEDURE SP_InsertAnswer
    @StudentID INT,
    @ExamID INT,
    @QuestionID INT,
    @ChoiceNumber INT = NULL,
    @IsCorrect BIT = NULL,
    @Mark DECIMAL(5,2) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        INSERT INTO Answers
        (
            StudentID, ExamID, QuestionID,
            ChoiceNumber, IsCorrect, Mark
        )
        VALUES
        (
            @StudentID, @ExamID, @QuestionID,
            @ChoiceNumber, @IsCorrect, @Mark
        );

        SELECT CAST(SCOPE_IDENTITY() AS INT) AS AnswerID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50070, 'Invalid reference or Answers constraint violation.', 1;
        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 50071, 'Duplicate Answer record.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- UPDATE
DROP PROCEDURE IF EXISTS SP_UpdateAnswer;
GO
CREATE OR ALTER PROCEDURE SP_UpdateAnswer
    @ID INT,
    @ChoiceNumber INT = NULL,
    @IsCorrect BIT = NULL,
    @Mark DECIMAL(5,2) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Answers
            WHERE ID = @ID
        )
            THROW 50072, 'Answer not found.', 1;

        UPDATE Answers
        SET ChoiceNumber = @ChoiceNumber,
            IsCorrect = @IsCorrect,
            Mark = @Mark
        WHERE ID = @ID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50073, 'Invalid Choice reference or Answers constraint violation.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- DELETE
DROP PROCEDURE IF EXISTS SP_DeleteAnswer;
GO
CREATE OR ALTER PROCEDURE SP_DeleteAnswer
    @ID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Answers
            WHERE ID = @ID
        )
            THROW 50074, 'Answer not found.', 1;

        DELETE FROM Answers
        WHERE ID = @ID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50075, 'Cannot delete this Answer because related records exist.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO