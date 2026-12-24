-- SELECT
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
CREATE OR ALTER PROCEDURE SP_InsertExam
    @ExamDate DATETIME,
    @Duration INT,
    @CourseID INT,
    @QuestionIDs dbo.QuestionIDList READONLY
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        -- Check Course
        IF NOT EXISTS (
            SELECT 1
            FROM Course
            WHERE CourseID = @CourseID
        )
            THROW 52103, 'The selected Course does not exist.', 1;

        -- Validate Questions and their Course
        IF EXISTS (
            SELECT 1
            FROM @QuestionIDs QI
            LEFT JOIN Question Q
                ON Q.QuestionID = QI.QuestionID
            WHERE Q.QuestionID IS NULL
               OR Q.CourseID <> @CourseID
        )
            THROW 52105, 'One or more Questions do not exist or do not belong to this Course.', 1;

        IF NOT EXISTS (SELECT 1 FROM @QuestionIDs)
            THROW 52105, 'An exam must contain at least one question.', 1;

        IF EXISTS (SELECT 1 FROM @QuestionIDs WHERE dbo.fn_QuestionIsReady(QuestionID) = 0)
            THROW 52105, 'Every question in an exam must have all its choices and exactly one correct choice.', 1;

        BEGIN TRANSACTION;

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
CREATE OR ALTER PROCEDURE SP_UpdateExam
    @ExamID INT,
    @ExamDate DATETIME,
    @Duration INT,
    @CourseID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (SELECT 1 FROM dbo.Exam WHERE ExamID = @ExamID)
            THROW 52101, 'Exam not found.', 1;

        IF EXISTS (SELECT 1 FROM dbo.Takes WHERE ExamID = @ExamID)
            THROW 52105, 'This exam has already been taken and cannot be changed.', 1;

        IF NOT EXISTS (SELECT 1 FROM dbo.Course WHERE CourseID = @CourseID)
            THROW 52103, 'The selected course does not exist.', 1;

        IF EXISTS (SELECT 1
                   FROM Includes I
                   JOIN Question Q ON Q.QuestionID = I.QuestionID
                   WHERE I.ExamID = @ExamID AND Q.CourseID <> @CourseID)
            THROW 52105, 'Cannot change the course because some included questions belong to another course.', 1;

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
            THROW 52104, 'Cannot delete this Exam because related records exist. Delete its Includes records first.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO