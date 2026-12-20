CREATE OR ALTER proc [dbo].[SP_ExamGeneration]
    @course varchar(100),
	@numOfTF int ,
	@numOfMCQ int ,
	@ExamDate DATETIME,
    @Duration INT
as
     declare @CourseID int
     select @CourseID=CourseID from Course where  Name =@course;

     declare  @Question  QuestionIDList;
	 insert into @Question
	 select top (@numOfMCQ) QuestionID from Question 
	 where CourseID=@CourseID AND Type='MCQ'
	 ORDER BY NEWID();
	 insert into @Question
	 select top (@numOfTF) QuestionID from Question 
	 where  CourseID=@CourseID AND Type='TF'
	 ORDER BY NEWID();
	 
     Exec SP_insertExam @ExamDate , @Duration , @CourseID ,@Question;