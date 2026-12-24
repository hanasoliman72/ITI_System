-- SELECT
CREATE OR ALTER PROCEDURE SP_SelectChoice
    @QuestionID INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT QuestionID, ChoiceNumber, Text, IsCorrect
    FROM Choice
    WHERE (@QuestionID IS NULL OR QuestionID = @QuestionID)
    ORDER BY QuestionID, ChoiceNumber;
END;
GO

-- INSERT
CREATE OR ALTER PROCEDURE dbo.SP_InsertChoice
    @QuestionID INT,
    @ChoiceNumber INT,
    @Text VARCHAR(300),
    @IsCorrect BIT = 0
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        IF NOT EXISTS (SELECT 1 FROM dbo.Question WHERE QuestionID = @QuestionID)
            THROW 52003, 'Question not found.', 1;

        IF dbo.fn_QuestionIsLocked(@QuestionID) = 1
            THROW 52005, 'This question is used in an exam that students already took, so its choices cannot be changed.', 1;

        IF @ChoiceNumber > 2 AND EXISTS (SELECT 1 FROM dbo.Question WHERE QuestionID = @QuestionID AND [Type] = 'TF')
            THROW 52005, 'A True/False question can only have choices 1 and 2.', 1;

        IF EXISTS (SELECT 1 FROM dbo.Choice WHERE QuestionID = @QuestionID AND ChoiceNumber = @ChoiceNumber)
            THROW 52002, 'This choice number already exists for this question.', 1;

        IF @IsCorrect = 1 AND EXISTS (SELECT 1 FROM dbo.Choice WHERE QuestionID = @QuestionID AND IsCorrect = 1)
            THROW 52005, 'This question already has a correct choice.', 1;

        INSERT INTO dbo.Choice (QuestionID, ChoiceNumber, [Text], IsCorrect)
        VALUES (@QuestionID, @ChoiceNumber, @Text, @IsCorrect);
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() IN (2601, 2627) THROW 52002, 'Duplicate choice, or the question already has a correct choice.', 1;
        IF ERROR_NUMBER() = 547 THROW 52003, 'Invalid question or choice number (must be 1 to 4).', 1;
        THROW;
    END CATCH
END
GO

-- UPDATE
CREATE OR ALTER PROCEDURE dbo.SP_UpdateChoice
    @QuestionID INT,
    @ChoiceNumber INT,
    @Text VARCHAR(300),
    @IsCorrect BIT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        IF NOT EXISTS (SELECT 1 FROM dbo.Choice WHERE QuestionID = @QuestionID AND ChoiceNumber = @ChoiceNumber)
            THROW 52001, 'Choice not found.', 1;

        IF dbo.fn_QuestionIsLocked(@QuestionID) = 1
            THROW 52005, 'This question is used in an exam that students already took, so its choices cannot be changed.', 1;

        BEGIN TRANSACTION;

        IF @IsCorrect = 1
            UPDATE dbo.Choice
            SET IsCorrect = 0
            WHERE QuestionID = @QuestionID AND ChoiceNumber <> @ChoiceNumber AND IsCorrect = 1;

        UPDATE dbo.Choice
        SET [Text] = @Text, IsCorrect = @IsCorrect
        WHERE QuestionID = @QuestionID AND ChoiceNumber = @ChoiceNumber;

        IF NOT EXISTS (SELECT 1 FROM dbo.Choice WHERE QuestionID = @QuestionID AND IsCorrect = 1)
            THROW 52005, 'A question must keep one correct choice. Mark another choice as correct instead.', 1;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
        IF ERROR_NUMBER() = 547 THROW 52003, 'Invalid choice data.', 1;
        THROW;
    END CATCH
END
GO

-- DELETE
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
            THROW 52001, 'Choice not found.', 1;

        IF dbo.fn_QuestionIsLocked(@QuestionID) = 1
            THROW 52005, 'This question is used in an exam that students already took, so its choices cannot be changed.', 1;

        DELETE FROM Choice
        WHERE QuestionID = @QuestionID
          AND ChoiceNumber = @ChoiceNumber;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 52004, 'Cannot delete this Choice because related records exist.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO