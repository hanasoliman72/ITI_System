----------------------------------------------------Topic----------------------------------------------------
-- SELECT
DROP PROCEDURE IF EXISTS SP_SelectTopic;
GO
CREATE OR ALTER PROCEDURE SP_SelectTopic
AS
BEGIN
    SET NOCOUNT ON;

    SELECT TopicID, Name, CourseID
    FROM Topic;
END;
GO

-- INSERT
DROP PROCEDURE IF EXISTS SP_InsertTopic;
GO
CREATE OR ALTER PROCEDURE SP_InsertTopic
    @Name VARCHAR(100),
    @CourseID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        INSERT INTO Topic (Name, CourseID)
        VALUES (@Name, @CourseID);

        SELECT CAST(SCOPE_IDENTITY() AS INT) AS TopicID;

    END TRY
    BEGIN CATCH

        IF ERROR_NUMBER() = 547
            THROW 50020, 'The selected Course does not exist.', 1;
        ELSE
            THROW;

    END CATCH
END;
GO

-- UPDATE
DROP PROCEDURE IF EXISTS SP_UpdateTopic;
GO
CREATE OR ALTER PROCEDURE SP_UpdateTopic
    @TopicID INT,
    @Name VARCHAR(100),
    @CourseID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        IF NOT EXISTS
        (
            SELECT 1
            FROM Topic
            WHERE TopicID = @TopicID
        )
            THROW 50005, 'Topic not found.', 1;

        IF NOT EXISTS
        (
            SELECT 1
            FROM Course
            WHERE CourseID = @CourseID
        )
            THROW 50020, 'The selected Course does not exist.', 1;

        UPDATE Topic
        SET Name = @Name,
            CourseID = @CourseID
        WHERE TopicID = @TopicID;

    END TRY
    BEGIN CATCH

        IF ERROR_NUMBER() = 547
            THROW 50020, 'The selected Course does not exist.', 1;
        ELSE
            THROW;

    END CATCH
END;
GO

-- DELETE
DROP PROCEDURE IF EXISTS SP_DeleteTopic;
GO
CREATE OR ALTER PROCEDURE SP_DeleteTopic
    @TopicID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        IF NOT EXISTS
        (
            SELECT 1
            FROM Topic
            WHERE TopicID = @TopicID
        )
            THROW 50006, 'Topic not found.', 1;

        DELETE FROM Topic
        WHERE TopicID = @TopicID;

    END TRY
    BEGIN CATCH

        IF ERROR_NUMBER() = 547
            THROW 50021, 'Cannot delete this Topic because related records exist.', 1;
        ELSE
            THROW;

    END CATCH
END;
GO