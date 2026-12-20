---------------------------- SP_ExamGeneration
SELECT * FROM Student;

SELECT * FROM Course;

SELECT * FROM Question
WHERE CourseID = 1;

SELECT * FROM Exam
WHERE ExamID = 12;

SELECT * FROM Includes
WHERE ExamID = 12;

EXEC Report_Exam
	@examID = 12;

SELECT * FROM Takes
WHERE ExamID = 12;

DECLARE @Today DATE = GETDATE();
EXEC SP_ExamGeneration
	@course = 'SQL Server',
	@numOfTF = 1,
	@numOfMCQ = 4 ,
	@ExamDate = @Today,
    @Duration = 30;

---------------------------- SP_ExamAnswer
EXEC SP_InsertTakes
	@StudentID = 1,
    @ExamID = 12,
    @Mark = NULL;

SELECT * FROM Takes
WHERE ExamID = 12;

DECLARE @Answers dbo.AnswerList;
INSERT INTO @Answers (QuestionID, ChoiceNumber)
VALUES
    (2, 3),
    (4, 1),
    (5, 4),
    (6, 3),
    (9, 2);
EXEC SP_ExamAnswer
	@ExamID = 12,
    @StudentID = 1,
    @Answers = @Answers;

SELECT * FROM Answers
WHERE ExamID = 12 AND StudentID = 1;

SELECT * FROM Enrollment
WHERE StudentID = 1;

---------------------------- SP_ExamCorrection
EXEC SP_ExamCorrection
    @StudentID = 1,
    @ExamID = 12;

SELECT * FROM Enrollment
WHERE StudentID = 1;