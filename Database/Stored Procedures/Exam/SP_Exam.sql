----------------------------------------------------Exam----------------------------------------------------
-- SELECT
DROP PROCEDURE IF EXISTS SP_SelectExam;
GO
CREATE OR ALTER PROCEDURE SP_SelectExam
AS
BEGIN
    SET NOCOUNT ON;

    SELECT ExamID, ExamDate, Duration, TotalMark,
           NumOfMCQ, NumOfTF, CourseID
    FROM Exam;
END;
GO

-- INSERT
DROP PROCEDURE IF EXISTS SP_InsertExam;
GO
CREATE OR ALTER PROCEDURE SP_InsertExam
    @ExamDate DATETIME,
    @Duration INT,
    @CourseID INT,
    @QuestionIDs dbo.QuestionIDList READONLY
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        -- Check Course
        IF NOT EXISTS (
            SELECT 1
            FROM Course
            WHERE CourseID = @CourseID
        )
            THROW 50130, 'The selected Course does not exist.', 1;

        -- Validate Questions and their Course
        IF EXISTS (
            SELECT 1
            FROM @QuestionIDs QI
            LEFT JOIN Question Q
                ON Q.QuestionID = QI.QuestionID
            WHERE Q.QuestionID IS NULL
               OR Q.CourseID <> @CourseID
        )
            THROW 50131, 'One or more Questions do not exist or do not belong to this Course.', 1;

        -- Insert Exam
        INSERT INTO Exam
            (ExamDate, Duration, TotalMark, NumOfMCQ, NumOfTF, CourseID)
        SELECT
            @ExamDate,
            @Duration,
            COALESCE(SUM(Q.Mark), 0),
            COUNT(CASE WHEN Q.Type = 'MCQ' THEN 1 END),
            COUNT(CASE WHEN Q.Type = 'TF' THEN 1 END),
            @CourseID
        FROM @QuestionIDs QI
        INNER JOIN Question Q
            ON Q.QuestionID = QI.QuestionID;

        DECLARE @ExamID INT = SCOPE_IDENTITY();

        -- Insert Questions into Includes
        INSERT INTO Includes (QuestionID, ExamID)
        SELECT QuestionID, @ExamID
        FROM @QuestionIDs;

        COMMIT TRANSACTION;

        SELECT @ExamID AS ExamID;

    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        IF ERROR_NUMBER() = 547
            THROW 50132, 'Exam constraint violation.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- UPDATE
DROP PROCEDURE IF EXISTS SP_UpdateExam;
GO
CREATE OR ALTER PROCEDURE SP_UpdateExam
    @ExamID INT,
    @ExamDate DATETIME,
    @Duration INT,
    @CourseID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Exam
            WHERE ExamID = @ExamID
        )
            THROW 50133, 'Exam not found.', 1;

        IF NOT EXISTS (
            SELECT 1
            FROM Course
            WHERE CourseID = @CourseID
        )
            THROW 50130, 'The selected Course does not exist.', 1;

        -- Existing Questions must belong to the new Course
        IF EXISTS (
            SELECT 1
            FROM Includes I
            INNER JOIN Question Q
                ON Q.QuestionID = I.QuestionID
            WHERE I.ExamID = @ExamID
              AND Q.CourseID <> @CourseID
        )
            THROW 50134, 'Cannot change Course because some included Questions belong to another Course.', 1;

        UPDATE Exam
        SET ExamDate = @ExamDate,
            Duration = @Duration,
            CourseID = @CourseID
        WHERE ExamID = @ExamID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50135, 'Invalid Exam duration or Course reference.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- DELETE
DROP PROCEDURE IF EXISTS SP_DeleteExam;
GO
CREATE OR ALTER PROCEDURE SP_DeleteExam
    @ExamID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Exam
            WHERE ExamID = @ExamID
        )
            THROW 50136, 'Exam not found.', 1;

        DELETE FROM Exam
        WHERE ExamID = @ExamID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50137, 'Cannot delete this Exam because related records exist. Delete its Includes records first.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO