-- SELECT
DROP PROCEDURE IF EXISTS SP_SelectCourse;
GO
CREATE OR ALTER PROCEDURE SP_SelectCourse
AS
BEGIN
    SET NOCOUNT ON;

    SELECT CourseID, Name, Description,
           DurationHours, MaxDegree, MinDegree
    FROM Course;
END;
GO

-- INSERT
DROP PROCEDURE IF EXISTS SP_InsertCourse;
GO
CREATE OR ALTER PROCEDURE SP_InsertCourse
    @Name VARCHAR(100),
    @Description VARCHAR(500) = NULL,
    @DurationHours INT,
    @MaxDegree INT,
    @MinDegree INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        INSERT INTO Course
            (Name, Description, DurationHours, MaxDegree, MinDegree)
        VALUES
            (@Name, @Description, @DurationHours, @MaxDegree, @MinDegree);

        SELECT CAST(SCOPE_IDENTITY() AS INT) AS CourseID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50120, 'Invalid Course duration or degree values.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- UPDATE
DROP PROCEDURE IF EXISTS SP_UpdateCourse;
GO
CREATE OR ALTER PROCEDURE SP_UpdateCourse
    @CourseID INT,
    @Name VARCHAR(100),
    @Description VARCHAR(500) = NULL,
    @DurationHours INT,
    @MaxDegree INT,
    @MinDegree INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Course
            WHERE CourseID = @CourseID
        )
            THROW 50121, 'Course not found.', 1;

        UPDATE Course
        SET Name = @Name,
            Description = @Description,
            DurationHours = @DurationHours,
            MaxDegree = @MaxDegree,
            MinDegree = @MinDegree
        WHERE CourseID = @CourseID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50122, 'Invalid Course duration or degree values.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- DELETE
DROP PROCEDURE IF EXISTS SP_DeleteCourse;
GO
CREATE OR ALTER PROCEDURE SP_DeleteCourse
    @CourseID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Course
            WHERE CourseID = @CourseID
        )
            THROW 50123, 'Course not found.', 1;

        DELETE FROM Course
        WHERE CourseID = @CourseID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50124, 'Cannot delete this Course because related records exist.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO