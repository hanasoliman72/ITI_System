----------------------------------------------------Choice----------------------------------------------------
-- SELECT
DROP PROCEDURE IF EXISTS SP_SelectChoice;
GO
CREATE OR ALTER PROCEDURE SP_SelectChoice
AS
BEGIN
    SET NOCOUNT ON;

    SELECT QuestionID, ChoiceNumber, Text, IsCorrect
    FROM Choice;
END;
GO

-- INSERT
DROP PROCEDURE IF EXISTS SP_InsertChoice;
GO
CREATE OR ALTER PROCEDURE SP_InsertChoice
    @QuestionID INT,
    @ChoiceNumber INT,
    @Text VARCHAR(300),
    @IsCorrect BIT = 0
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        -- Check duplicate ChoiceNumber
        IF EXISTS (
                SELECT 1
                FROM Choice
                WHERE QuestionID = @QuestionID
                    AND ChoiceNumber = @ChoiceNumber
        )
                THROW 50041, 'This Choice number already exists for this Question.', 1;

        -- Check multiple correct answers
        IF @IsCorrect = 1 AND EXISTS (
                SELECT 1
                FROM Choice
                WHERE QuestionID = @QuestionID
                    AND IsCorrect = 1
        )
                THROW 50042, 'This Question already has a correct answer.', 1;

        INSERT INTO Choice
            (QuestionID, ChoiceNumber, Text, IsCorrect)
        VALUES
            (@QuestionID, @ChoiceNumber, @Text, @IsCorrect);
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50040, 'Invalid Question reference or Choice constraint violation.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- UPDATE
DROP PROCEDURE IF EXISTS SP_UpdateChoice;
GO
CREATE OR ALTER PROCEDURE SP_UpdateChoice
    @QuestionID INT,
    @ChoiceNumber INT,
    @Text VARCHAR(300),
    @IsCorrect BIT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Choice
            WHERE QuestionID = @QuestionID
              AND ChoiceNumber = @ChoiceNumber
        )
            THROW 50042, 'Choice not found.', 1;

        UPDATE Choice
        SET Text = @Text,
            IsCorrect = @IsCorrect
        WHERE QuestionID = @QuestionID
          AND ChoiceNumber = @ChoiceNumber;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50043, 'Choice constraint violation.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- DELETE
DROP PROCEDURE IF EXISTS SP_DeleteChoice;
GO
CREATE OR ALTER PROCEDURE SP_DeleteChoice
    @QuestionID INT,
    @ChoiceNumber INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Choice
            WHERE QuestionID = @QuestionID
              AND ChoiceNumber = @ChoiceNumber
        )
            THROW 50044, 'Choice not found.', 1;

        DELETE FROM Choice
        WHERE QuestionID = @QuestionID
          AND ChoiceNumber = @ChoiceNumber;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50045, 'Cannot delete this Choice because related records exist.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO