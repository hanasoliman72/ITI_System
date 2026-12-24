-- SELECT
CREATE OR ALTER PROCEDURE SP_SelectQuestion
AS
BEGIN
    SET NOCOUNT ON;

    SELECT QuestionID, Text, Mark, Type, CourseID
    FROM Question;
END;
GO

-- INSERT
CREATE OR ALTER PROCEDURE SP_InsertQuestionWithChoices
    @Text VARCHAR(500),
    @Mark DECIMAL(5,2),
    @Type VARCHAR(3),
    @CourseID INT,
    @Choices ChoiceList READONLY
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        DECLARE @Count INT   = (SELECT COUNT(*) FROM @Choices);
        DECLARE @Correct INT = (SELECT COUNT(*) FROM @Choices WHERE IsCorrect = 1);

        IF (@Type = 'MCQ' AND @Count <> 4) OR (@Type = 'TF' AND @Count <> 2)
            THROW 51905, 'An MCQ question needs exactly 4 choices and a True/False question exactly 2.', 1;

        IF @Correct <> 1
            THROW 51905, 'A question needs exactly one correct choice.', 1;

        IF EXISTS (SELECT 1 FROM @Choices WHERE ChoiceNumber < 1 OR ChoiceNumber > @Count)
            THROW 51905, 'Choice numbers must run from 1 to the number of choices.', 1;

        BEGIN TRANSACTION;

        INSERT INTO Question ([Text], Mark, [Type], CourseID)
        VALUES (@Text, @Mark, @Type, @CourseID);

        DECLARE @QuestionID INT = SCOPE_IDENTITY();

        INSERT INTO Choice (QuestionID, ChoiceNumber, [Text], IsCorrect)
        SELECT @QuestionID, ChoiceNumber, [Text], IsCorrect
        FROM @Choices;

        COMMIT TRANSACTION;

        SELECT @QuestionID AS QuestionID;
    END TRY
    BEGIN CATCH
        IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
        IF ERROR_NUMBER() = 547 THROW 51903, 'Invalid course or question data.', 1;
        THROW;
    END CATCH
END
GO

--DROP PROCEDURE IF EXISTS SP_InsertQuestion;
--GO
--CREATE OR ALTER PROCEDURE SP_InsertQuestion
--    @Text VARCHAR(500),
--    @Mark DECIMAL(5,2),
--    @Type VARCHAR(3),
--    @CourseID INT
--AS
--BEGIN
--    SET NOCOUNT ON;

--    BEGIN TRY
--        INSERT INTO Question (Text, Mark, Type, CourseID)
--        VALUES (@Text, @Mark, @Type, @CourseID);

--        SELECT CAST(SCOPE_IDENTITY() AS INT) AS QuestionID;
--    END TRY
--    BEGIN CATCH
--        IF ERROR_NUMBER() = 547
--            THROW 50020, 'Invalid Course reference or Question constraint violation.', 1;
--        ELSE IF ERROR_NUMBER() IN (2601, 2627)
--            THROW 50021, 'Duplicate Question record.', 1;
--        ELSE
--            THROW;
--    END CATCH
--END;
--GO

-- UPDATE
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
            THROW 51901, 'Question not found.', 1;

        UPDATE Question
        SET Text = @Text,
            Mark = @Mark,
            Type = @Type,
            CourseID = @CourseID
        WHERE QuestionID = @QuestionID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 51903, 'Invalid Course reference or Question constraint violation.', 1;
        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 50024, 'Duplicate Question record.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- DELETE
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
