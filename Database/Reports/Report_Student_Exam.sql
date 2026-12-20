-- 6.Report that takes exam number and the student ID then returns 
-- the Questions in this exam with the student answers.
CREATE OR ALTER PROCEDURE Report_Student_Exam @examID INT, @studentID INT
WITH ENCRYPTION
AS
	SELECT
		S.StudentID,
        CONCAT(S.Fname, ' ', S.Lname) AS StudentFullName,
		Q.QuestionID, 
		Q.Text AS QuestionText, 
		Q.Mark AS QuestionMark, 
		Q.Type AS QuestionType, 
		A.ChoiceNumber AS StudentChoiceNumber, 
		CH_S.Text AS StudentAnswer,
		CH_C.Text AS CorrectAnswer,
		A.IsCorrect,
		A.Mark AS MarkEarned
	FROM Includes I

	JOIN Student S
		on S.StudentID = @studentID

	JOIN Question Q 
		ON I.QuestionID = Q.QuestionID -- Retrieves the questions belonging to the exam

	LEFT JOIN Answers A 
		ON I.ExamID = A.ExamID -- Retrieves the student's answer for each question
	    AND A.QuestionID = I.QuestionID
		AND A.StudentID  = @StudentID

    LEFT JOIN Choice CH_S 
		ON CH_S.QuestionID = A.QuestionID -- Retrieves the text of the choice selected by the student
		AND CH_S.ChoiceNumber = A.ChoiceNumber

	LEFT JOIN Choice CH_C 
		ON CH_C.QuestionID = Q.QuestionID -- Retrieves the correct answer for each question
		AND CH_C.IsCorrect = 1
    
	WHERE I.ExamID = @examID
	ORDER BY Q.QuestionID;