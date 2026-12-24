-- 6.Report that takes exam number and the student ID then returns 
-- the Questions in this exam with the student answers.
CREATE OR ALTER PROCEDURE Report_Student_Exam @examID INT, @studentID INT
AS
BEGIN
    SET NOCOUNT ON;
	SELECT  
		S.StudentID,
        CONCAT(S.Fname, ' ', S.Lname) AS StudentFullName,
        T.Mark AS ExamMark,
        E.TotalMark AS ExamTotalMark,
        Q.QuestionID,
        Q.Text AS QuestionText,
        Q.Type AS QuestionType,
        Q.Mark AS QuestionMark,
        A.ChoiceNumber AS StudentChoiceNumber,
        CH_S.Text AS StudentAnswer,
        CH_C.Text AS CorrectAnswer,
        A.IsCorrect,
        A.Mark AS MarkEarned
	FROM Takes T
    JOIN Student  S ON S.StudentID  = T.StudentID

    JOIN Exam     E ON E.ExamID     = T.ExamID

    JOIN Includes I ON I.ExamID     = T.ExamID

    JOIN Question Q ON Q.QuestionID = I.QuestionID

    LEFT JOIN Answers A  ON A.ExamID     = I.ExamID
                        AND A.QuestionID = I.QuestionID
                        AND A.StudentID  = T.StudentID

    LEFT JOIN Choice CH_S ON CH_S.QuestionID   = A.QuestionID
                         AND CH_S.ChoiceNumber = A.ChoiceNumber

    LEFT JOIN Choice CH_C ON CH_C.QuestionID = Q.QuestionID
                         AND CH_C.IsCorrect  = 1

    WHERE T.ExamID = @ExamID
      AND T.StudentID = @StudentID
    ORDER BY Q.QuestionID
END;