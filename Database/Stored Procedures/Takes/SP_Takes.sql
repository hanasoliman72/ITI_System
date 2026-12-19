----------------------------------------------------Takes----------------------------------------------------
-- SELECT
DROP PROCEDURE IF EXISTS SP_SelectTakes;
GO
CREATE OR ALTER PROCEDURE SP_SelectTakes
AS
BEGIN
    SET NOCOUNT ON;

    SELECT StudentID, ExamID, Mark
    FROM Takes;
END;
GO

-- INSERT
DROP PROCEDURE IF EXISTS SP_InsertTakes;
GO
CREATE OR ALTER PROCEDURE SP_InsertTakes
    @StudentID INT,
    @ExamID INT,
    @Mark DECIMAL(5,2) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        INSERT INTO Takes (StudentID, ExamID, Mark)
        VALUES (@StudentID, @ExamID, @Mark);
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50060, 'Invalid Student or Exam reference, or Takes constraint violation.', 1;
        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 50061, 'This student already has an attempt for this exam.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- UPDATE
DROP PROCEDURE IF EXISTS SP_UpdateTakes;
GO
CREATE OR ALTER PROCEDURE SP_UpdateTakes
    @StudentID INT,
    @ExamID INT,
    @Mark DECIMAL(5,2)
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Takes
            WHERE StudentID = @StudentID
              AND ExamID = @ExamID
        )
            THROW 50062, 'Exam attempt not found.', 1;

        UPDATE Takes
        SET Mark = @Mark
        WHERE StudentID = @StudentID
          AND ExamID = @ExamID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50063, 'Invalid Mark value or Takes constraint violation.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- DELETE
DROP PROCEDURE IF EXISTS SP_DeleteTakes;
GO
CREATE OR ALTER PROCEDURE SP_DeleteTakes
    @StudentID INT,
    @ExamID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Takes
            WHERE StudentID = @StudentID
              AND ExamID = @ExamID
        )
            THROW 50064, 'Exam attempt not found.', 1;

        DELETE FROM Takes
        WHERE StudentID = @StudentID
          AND ExamID = @ExamID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50065, 'Cannot delete this exam attempt because related records exist.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO