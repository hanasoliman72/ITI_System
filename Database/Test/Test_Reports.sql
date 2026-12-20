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