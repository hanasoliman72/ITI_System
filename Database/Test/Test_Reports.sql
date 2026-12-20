EXEC Report_Instructor_Courses
	@InstructorID = 1;

SELECT * FROM Teaches
WHERE InstructorID = 1;

SELECT * FROM Course
WHERE CourseID IN (1,6);

SELECT * FROM Enrollment
WHERE CourseID IN (1,6);

EXEC Report_Course_Topics
	@CourseID = 2;

SELECT * FROM Topic
WHERE CourseID = 2;

EXEC Report_StudentsByDept
	@DeptID = 1;

EXEC Report_StudentGrades
	@StudentID = 1;

EXEC Report_Student_Exam
	@examID = 1,
	@studentID = 1;