----------------------------------------------------Question----------------------------------------------------
-- SELECT
DROP PROCEDURE IF EXISTS SP_SelectQuestion;
GO
CREATE OR ALTER PROCEDURE SP_SelectQuestion
AS
BEGIN
    SET NOCOUNT ON;

    SELECT QuestionID, Text, Mark, Type, CourseID
    FROM Question;
END;
GO

-- INSERT
DROP PROCEDURE IF EXISTS SP_InsertQuestion;
GO
CREATE OR ALTER PROCEDURE SP_InsertQuestion
    @Text VARCHAR(500),
    @Mark DECIMAL(5,2),
    @Type VARCHAR(3),
    @CourseID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        INSERT INTO Question (Text, Mark, Type, CourseID)
        VALUES (@Text, @Mark, @Type, @CourseID);

        SELECT CAST(SCOPE_IDENTITY() AS INT) AS QuestionID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50020, 'Invalid Course reference or Question constraint violation.', 1;
        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 50021, 'Duplicate Question record.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- UPDATE
DROP PROCEDURE IF EXISTS SP_UpdateQuestion;
GO
CREATE OR ALTER PROCEDURE SP_UpdateQuestion
    @QuestionID INT,
    @Text VARCHAR(500),
    @Mark DECIMAL(5,2),
    @Type VARCHAR(3),
    @CourseID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Question
            WHERE QuestionID = @QuestionID
        )
            THROW 50022, 'Question not found.', 1;

        UPDATE Question
        SET Text = @Text,
            Mark = @Mark,
            Type = @Type,
            CourseID = @CourseID
        WHERE QuestionID = @QuestionID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50023, 'Invalid Course reference or Question constraint violation.', 1;
        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 50024, 'Duplicate Question record.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- DELETE
DROP PROCEDURE IF EXISTS SP_DeleteQuestion;
GO
CREATE OR ALTER PROCEDURE SP_DeleteQuestion
    @QuestionID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Question
            WHERE QuestionID = @QuestionID
        )
            THROW 50025, 'Question not found.', 1;

        DELETE FROM Question
        WHERE QuestionID = @QuestionID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50026, 'Cannot delete this Question because related records exist.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO
