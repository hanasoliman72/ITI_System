-- 5.Report that takes exam number and returns 
-- the Questions in it and choices [freeform report]
CREATE OR ALTER PROCEDURE Report_Exam @examID INT
AS
BEGIN
	SET NOCOUNT ON;
	SELECT Q.QuestionID, 
		Q.Text AS QuestionText, 
		Q.Mark AS QuestionMark, 
		STRING_AGG(CAST(CH.ChoiceNumber AS VARCHAR(10)) + ' -  ' + CH.Text, 
		           CHAR(13) + CHAR(10))
		    WITHIN GROUP (ORDER BY CH.ChoiceNumber) AS Choices
	FROM Includes I
	JOIN Question Q 
		ON I.QuestionID = Q.QuestionID
	JOIN Choice CH 
		ON Q.QuestionID = CH.QuestionID

	WHERE I.ExamID = @examID
	GROUP BY Q.QuestionID, Q.Text, Q.Mark
	ORDER BY Q.QuestionID
END;