-- 1 when the question belongs to an exam that students already took
CREATE OR ALTER FUNCTION dbo.fn_QuestionIsLocked (@QuestionID INT)
RETURNS BIT
AS
BEGIN
    RETURN CASE WHEN EXISTS (
                    SELECT 1
                    FROM dbo.Includes I
                    JOIN dbo.Takes T ON T.ExamID = I.ExamID
                    WHERE I.QuestionID = @QuestionID)
                THEN 1 ELSE 0 END;
END
GO

-- 1 when the question has all its choices (MCQ = 4, TF = 2) and exactly one correct choice
CREATE OR ALTER FUNCTION dbo.fn_QuestionIsReady (@QuestionID INT)
RETURNS BIT
AS
BEGIN
    RETURN CASE WHEN EXISTS (
                    SELECT 1
                    FROM dbo.Question Q
                    WHERE Q.QuestionID = @QuestionID
                      AND (SELECT COUNT(*) FROM dbo.Choice C WHERE C.QuestionID = Q.QuestionID)
                          = CASE Q.Type WHEN 'MCQ' THEN 4 ELSE 2 END
                      AND (SELECT COUNT(*) FROM dbo.Choice C WHERE C.QuestionID = Q.QuestionID AND C.IsCorrect = 1) = 1)
                THEN 1 ELSE 0 END;
END
GO

