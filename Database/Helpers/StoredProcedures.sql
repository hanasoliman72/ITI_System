-- Recalculates TotalMark / NumOfMCQ / NumOfTF
CREATE OR ALTER PROCEDURE dbo.SP_RecalcExam
    @ExamID INT
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE E
    SET TotalMark = X.Total,
        NumOfMCQ  = X.MCQ,
        NumOfTF   = X.TF
    FROM dbo.Exam E
    CROSS APPLY (SELECT COALESCE(SUM(Q.Mark), 0) AS Total, -- CROSS APPLY allows the subquery to reference columns from the outer query (E.ExamID)
                        COUNT(CASE WHEN Q.Type = 'MCQ' THEN 1 END) AS MCQ,
                        COUNT(CASE WHEN Q.Type = 'TF'  THEN 1 END) AS TF
        FROM dbo.Includes I
        JOIN dbo.Question Q ON Q.QuestionID = I.QuestionID
        WHERE I.ExamID = E.ExamID) X
    WHERE E.ExamID = @ExamID;
END
GO