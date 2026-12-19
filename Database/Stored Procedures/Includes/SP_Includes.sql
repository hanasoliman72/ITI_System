----------------------------------------------------Includes----------------------------------------------------
-- SELECT
DROP PROCEDURE IF EXISTS SP_SelectIncludes;
GO
CREATE OR ALTER PROCEDURE SP_SelectIncludes
AS
BEGIN
    SET NOCOUNT ON;

    SELECT QuestionID, ExamID
    FROM Includes;
END;
GO

-- INSERT
DROP PROCEDURE IF EXISTS SP_InsertIncludes;
GO
CREATE OR ALTER PROCEDURE SP_InsertIncludes
    @QuestionID INT,
    @ExamID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        -- Check Exam
        IF NOT EXISTS (
            SELECT 1
            FROM Exam
            WHERE ExamID = @ExamID
        )
            THROW 50140, 'Exam not found.', 1;

        -- Check Question and Course compatibility
        IF NOT EXISTS (
            SELECT 1
            FROM Question Q
            INNER JOIN Exam E
                ON E.CourseID = Q.CourseID
            WHERE Q.QuestionID = @QuestionID
              AND E.ExamID = @ExamID
        )
            THROW 50141, 'Question does not exist or does not belong to the Exam Course.', 1;

        INSERT INTO Includes (QuestionID, ExamID)
        VALUES (@QuestionID, @ExamID);

        -- Recalculate Exam information
        UPDATE E
        SET TotalMark = (
                SELECT COALESCE(SUM(Q.Mark), 0)
                FROM Includes I
                INNER JOIN Question Q
                    ON Q.QuestionID = I.QuestionID
                WHERE I.ExamID = E.ExamID
            ),
            NumOfMCQ = (
                SELECT COUNT(*)
                FROM Includes I
                INNER JOIN Question Q
                    ON Q.QuestionID = I.QuestionID
                WHERE I.ExamID = E.ExamID
                  AND Q.Type = 'MCQ'
            ),
            NumOfTF = (
                SELECT COUNT(*)
                FROM Includes I
                INNER JOIN Question Q
                    ON Q.QuestionID = I.QuestionID
                WHERE I.ExamID = E.ExamID
                  AND Q.Type = 'TF'
            )
        FROM Exam E
        WHERE E.ExamID = @ExamID;

        COMMIT TRANSACTION;

    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        IF ERROR_NUMBER() = 547
            THROW 50142, 'Invalid Question or Exam reference.', 1;

        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 50143, 'This Question is already included in this Exam.', 1;

        ELSE
            THROW;
    END CATCH
END;
GO

-- DELETE
DROP PROCEDURE IF EXISTS SP_DeleteIncludes;
GO
CREATE OR ALTER PROCEDURE SP_DeleteIncludes
    @QuestionID INT,
    @ExamID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        IF NOT EXISTS (
            SELECT 1
            FROM Includes
            WHERE QuestionID = @QuestionID
              AND ExamID = @ExamID
        )
            THROW 50144, 'Question-Exam assignment not found.', 1;

        DELETE FROM Includes
        WHERE QuestionID = @QuestionID
          AND ExamID = @ExamID;

        -- Recalculate Exam information
        UPDATE E
        SET TotalMark = (
                SELECT COALESCE(SUM(Q.Mark), 0)
                FROM Includes I
                INNER JOIN Question Q
                    ON Q.QuestionID = I.QuestionID
                WHERE I.ExamID = E.ExamID
            ),
            NumOfMCQ = (
                SELECT COUNT(*)
                FROM Includes I
                INNER JOIN Question Q
                    ON Q.QuestionID = I.QuestionID
                WHERE I.ExamID = E.ExamID
                  AND Q.Type = 'MCQ'
            ),
            NumOfTF = (
                SELECT COUNT(*)
                FROM Includes I
                INNER JOIN Question Q
                    ON Q.QuestionID = I.QuestionID
                WHERE I.ExamID = E.ExamID
                  AND Q.Type = 'TF'
            )
        FROM Exam E
        WHERE E.ExamID = @ExamID;

        COMMIT TRANSACTION;

    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        IF ERROR_NUMBER() = 547
            THROW 50145, 'Cannot remove this Question because student answers reference it.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO