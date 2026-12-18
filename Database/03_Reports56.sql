-- 5.Report that takes exam number and returns 
-- the Questions in it and choices [freeform report]
CREATE OR ALTER PROCEDURE Report_Exam @examID INT
WITH ENCRYPTION
AS
	SELECT Q.QuestionID, 
		Q.Text AS QuestionText, 
		Q.Mark AS QuestionMark, 
		Q.Type AS QuestionType, 
		CH.ChoiceNumber, 
		CH.Text AS ChoiceText,
		CH.IsCorrect
	FROM Includes I
	JOIN Question Q 
		ON I.QuestionID = Q.QuestionID
	JOIN Choice CH 
		ON Q.QuestionID = CH.QuestionID

	WHERE I.ExamID = @examID
	ORDER BY Q.QuestionID, CH.ChoiceNumber;
GO


-- 6.Report that takes exam number and the student ID then returns 
-- the Questions in this exam with the student answers.
CREATE OR ALTER PROCEDURE Report_Student_Exam @examID INT, @studentID INT
WITH ENCRYPTION
AS
	SELECT Q.QuestionID, 
		Q.Text AS QuestionText, 
		Q.Mark AS QuestionMark, 
		Q.Type AS QuestionType, 
		A.ChoiceNumber AS StudentChoiceNumber, 
		CH_S.Text AS StudentAnswer,
		CH_C.Text AS CorrectAnswer,
		A.IsCorrect,
		A.Mark AS MarkEarned
	FROM Includes I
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
GO