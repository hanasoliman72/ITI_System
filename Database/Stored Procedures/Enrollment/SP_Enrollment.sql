-- SELECT
DROP PROCEDURE IF EXISTS SP_SelectEnrollment;
GO
CREATE OR ALTER PROCEDURE SP_SelectEnrollment
AS
BEGIN
    SET NOCOUNT ON;

    SELECT StudentID, CourseID, Grade
    FROM Enrollment;
END;
GO

-- INSERT
DROP PROCEDURE IF EXISTS SP_InsertEnrollment;
GO
CREATE OR ALTER PROCEDURE SP_InsertEnrollment
    @StudentID INT,
    @CourseID INT,
    @Grade DECIMAL(5,2) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        INSERT INTO Enrollment
            (StudentID, CourseID, Grade)
        VALUES
            (@StudentID, @CourseID, @Grade);

    END TRY
    BEGIN CATCH

        IF ERROR_NUMBER() = 547
            THROW 50040, 'Invalid Student or Course reference.', 1;

        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 50041, 'This student is already enrolled in this course.', 1;

        ELSE
            THROW;

    END CATCH
END;
GO

-- UPDATE
DROP PROCEDURE IF EXISTS SP_UpdateEnrollment;
GO
CREATE OR ALTER PROCEDURE SP_UpdateEnrollment
    @StudentID INT,
    @CourseID INT,
    @Grade DECIMAL(5,2)
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        IF NOT EXISTS
        (
            SELECT 1
            FROM Enrollment
            WHERE StudentID = @StudentID
              AND CourseID = @CourseID
        )
            THROW 50008, 'Enrollment not found.', 1;

        UPDATE Enrollment
        SET Grade = @Grade
        WHERE StudentID = @StudentID
          AND CourseID = @CourseID;

    END TRY
    BEGIN CATCH

        IF ERROR_NUMBER() = 547
            THROW 50042, 'Invalid Grade value.', 1;

        ELSE
            THROW;

    END CATCH
END;
GO

-- DELETE
DROP PROCEDURE IF EXISTS SP_DeleteEnrollment;
GO
CREATE OR ALTER PROCEDURE SP_DeleteEnrollment
    @StudentID INT,
    @CourseID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        DELETE FROM Enrollment
        WHERE StudentID = @StudentID
          AND CourseID = @CourseID;

        IF @@ROWCOUNT = 0
            THROW 50009, 'Enrollment not found.', 1;

    END TRY
    BEGIN CATCH

        IF ERROR_NUMBER() = 547
            THROW 50043, 'Cannot delete this enrollment because related records exist.', 1;

        ELSE
            THROW;

    END CATCH
END;
GO