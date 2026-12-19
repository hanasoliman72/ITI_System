----------------------------------------------------Branch----------------------------------------------------
-- Test SELECT
EXEC SP_SelectBranch;

-- Valid INSERT
EXEC SP_InsertBranch
    @Name = 'Aswan',
    @Location = 'Aswan',
    @Phone = NULL;

-- Valid UPDATE
EXEC SP_UpdateBranch
    @BranchID = 4,
    @Name = 'ASWAN',
    @Location = NULL,
    @Phone = NULL;

-- Invalid UPDATE
EXEC SP_UpdateBranch
    @BranchID = 5,
    @Name = 'ASWAN',
    @Location = NULL,
    @Phone = NULL;

-- Valid DELETE
EXEC SP_DeleteBranch
    @BranchID = 4;

-- Invalid DELETE
EXEC SP_DeleteBranch
    @BranchID = 5;

-- Invalid DELETE (related records exist)
EXEC SP_DeleteBranch
    @BranchID = 1;

----------------------------------------------------Department----------------------------------------------------
-- Test SELECT
EXEC SP_SelectDepartment;

-- Valid INSERT
EXEC SP_InsertDepartment
   @Name = 'UI/UX',
   @Description = NULL;

-- Valid UPDATE
EXEC SP_UpdateDepartment
    @DeptID = 5,
    @Name = 'UI-UX',
    @Description = NULL;

-- Invalid UPDATE
EXEC SP_UpdateDepartment
    @DeptID = 15,
    @Name = 'UI-UX',
    @Description = NULL;

-- Valid DELETE
EXEC SP_DeleteDepartment
    @DeptID = 5;

-- Invalid DELETE
EXEC SP_DeleteBranch
    @BranchID = 5;

-- Invalid DELETE (related records exist)
EXEC SP_DeleteBranch
    @BranchID = 1;

----------------------------------------------------Department_Branch----------------------------------------------------
EXEC SP_SelectDepartment_Branch;

EXEC SP_InsertDepartment_Branch
    @BranchID = 2,
    @DeptID = 4;

EXEC SP_DeleteDepartment_Branch
    @BranchID = 2,
    @DeptID = 4;
    
EXEC SP_DeleteDepartment_Branch
    @BranchID = 2,
    @DeptID = 10;

----------------------------------------------------Course----------------------------------------------------
EXEC SP_SelectCourse;

EXEC SP_InsertCourse
    @Name = 'OS',
    @Description = NULL,
    @DurationHours = 21,
    @MaxDegree = 100,
    @MinDegree = 40;

EXEC SP_UpdateCourse
    @CourseID = 7,
    @Name = 'OS',
    @Description = NULL,
    @DurationHours = 25,
    @MaxDegree = 100,
    @MinDegree = 40;

EXEC SP_UpdateCourse
    @CourseID = 10,
    @Name = 'OS',
    @Description = NULL,
    @DurationHours = 25,
    @MaxDegree = 100,
    @MinDegree = 40;

EXEC SP_DeleteCourse
    @CourseID = 7;

EXEC SP_DeleteCourse
    @CourseID = 1;

EXEC SP_DeleteCourse
    @CourseID = 10;

----------------------------------------------------Instructor----------------------------------------------------
EXEC SP_SelectInstructor;

EXEC SP_InsertInstructor
    @DeptID = 1,
    @BranchID = 1,
    @Fname = 'Ahmed',
    @Lname = 'Mohamed',
    @Email = 'ahmed.test@iti.com',
    @HashPassword = 'hashed_password',
    @Gender = 'Male',
    @Salary = 10000,
    @Phone = '01012345678',
    @Degree = 'Bachelor',
    @HireDate = '2026-12-18';

EXEC SP_UpdateInstructor
    @InstructorID = 1,
    @DeptID = 1,
    @BranchID = 1,
    @Fname = 'Ahmed',
    @Lname = 'Ali',
    @Email = 'ahmed.updated@iti.com',
    @Gender = 'Male',
    @Salary = 12000;

EXEC SP_DeleteInstructor
    @InstructorID = 10;

----------------------------------------------------Student----------------------------------------------------
EXEC SP_InsertStudent
    @DeptID = 1,
    @BranchID = 1,
    @Fname = 'Omar',
    @Lname = 'Ahmed',
    @Email = 'omar.test@iti.com',
    @HashPassword = 'hashed_password',
    @Phone = '01012345678',
    @Address = 'Assiut',
    @Gender = 'Male',
    @BirthDate = '2002-05-15';

EXEC SP_SelectStudent;

EXEC SP_UpdateStudent
    @StudentID = 13,
    @DeptID = 1,
    @BranchID = 1,
    @Fname = 'Omar',
    @Lname = 'Mohamed',
    @Email = 'omar.updated@iti.com',
    @Phone = '01112345678',
    @Address = 'Cairo',
    @Gender = 'Male',
    @BirthDate = '2002-05-15';

EXEC SP_DeleteStudent
    @StudentID = 13;

----------------------------------------------------Topic----------------------------------------------------
EXEC SP_SelectTopic;

-- TEST INSERT: VALID
EXEC SP_InsertTopic
    @Name = 'Database Fundamentals',
    @CourseID = 1;

-- TEST INSERT: INVALID COURSE
EXEC SP_InsertTopic
    @Name = 'Testing Topic',
    @CourseID = 99999;

-- TEST UPDATE: VALID
EXEC SP_UpdateTopic
    @TopicID = 1,
    @Name = 'Advanced Database',
    @CourseID = 1;

-- TEST UPDATE: TOPIC NOT FOUND
EXEC SP_UpdateTopic
    @TopicID = 99999,
    @Name = 'Test Topic',
    @CourseID = 1;

-- TEST UPDATE: INVALID COURSE
EXEC SP_UpdateTopic
    @TopicID = 1,
    @Name = 'Test Topic',
    @CourseID = 99999;

-- TEST DELETE: TOPIC NOT FOUND
EXEC SP_DeleteTopic
    @TopicID = 99999;

-- TEST DELETE: VALID
-- Use a TopicID that has no related records.
EXEC SP_DeleteTopic
    @TopicID = 3;

----------------------------------------------------Teaches----------------------------------------------------
-- TEST SELECT
EXEC SP_SelectTeaches;

-- TEST INSERT: VALID
EXEC SP_InsertTeaches
    @CourseID = 6,
    @BranchID = 3,
    @DeptID = 1,
    @InstructorID = 1;

-- TEST INSERT: INVALID FOREIGN KEY
EXEC SP_InsertTeaches
    @CourseID = 99999,
    @BranchID = 1,
    @DeptID = 1,
    @InstructorID = 1;

-- TEST INSERT: DUPLICATE ASSIGNMENT
-- Execute only if the previous valid INSERT succeeded.
EXEC SP_InsertTeaches
    @CourseID = 6,
    @BranchID = 3,
    @DeptID = 1,
    @InstructorID = 1;


-- UPDATE: valid
EXEC SP_UpdateTeaches
    @CourseID = 3,
    @BranchID = 1,
    @DeptID = 1,
    @InstructorID = 6;

-- UPDATE: not found (expects 50007)
EXEC SP_UpdateTeaches
    @CourseID = 999999,
    @BranchID = 1,
    @DeptID = 1,
    @InstructorID = 6;

-- UPDATE: invalid instructor (expects 50033)
EXEC SP_UpdateTeaches
    @CourseID = 3,
    @BranchID = 1,
    @DeptID = 1,
    @InstructorID = 10088;

-- TEST DELETE: NOT FOUND
EXEC SP_DeleteTeaches
    @CourseID = 99999,
    @BranchID = 1,
    @DeptID = 1;

-- TEST DELETE: VALID
EXEC SP_DeleteTeaches
    @CourseID = 6,
    @BranchID = 3,
    @DeptID = 1;

-- TEST DELETE: VERIFY
EXEC SP_SelectTeaches;

----------------------------------------------------Enrollment----------------------------------------------------

-- TEST SELECT
EXEC SP_SelectEnrollment;

-- TEST INSERT: VALID
EXEC SP_InsertEnrollment
    @StudentID = 2,
    @CourseID = 2,
    @Grade = NULL;

-- TEST INSERT: INVALID STUDENT OR COURSE
EXEC SP_InsertEnrollment
    @StudentID = 99999,
    @CourseID = 1,
    @Grade = NULL;

-- TEST INSERT: DUPLICATE ENROLLMENT
-- Execute only if the previous valid INSERT succeeded.
EXEC SP_InsertEnrollment
    @StudentID = 2,
    @CourseID = 2,
    @Grade = NULL;


-- TEST UPDATE: VALID
EXEC SP_UpdateEnrollment
    @StudentID = 2,
    @CourseID = 2,
    @Grade = 95.50;

-- TEST UPDATE: ENROLLMENT NOT FOUND
EXEC SP_UpdateEnrollment
    @StudentID = 99999,
    @CourseID = 2,
    @Grade = 90;

-- TEST UPDATE: NULL GRADE
-- This tests whether the Grade column allows NULL.
EXEC SP_UpdateEnrollment
    @StudentID = 2,
    @CourseID = 2,
    @Grade = NULL;


-- TEST DELETE: ENROLLMENT NOT FOUND
EXEC SP_DeleteEnrollment
    @StudentID = 99999,
    @CourseID = 1;

-- TEST DELETE: VALID
EXEC SP_DeleteEnrollment
    @StudentID = 2,
    @CourseID = 2;

-- TEST DELETE: VERIFY
EXEC SP_SelectEnrollment;

----------------------------------------------------Question----------------------------------------------------
-- TEST SELECT
EXEC SP_SelectQuestion;

-- TEST 1: Valid Insert
EXEC SP_InsertQuestion
    @Text = 'What is SQL?',
    @Mark = 5,
    @Type = 'MCQ',
    @CourseID = 1;

-- TEST 2: Invalid CourseID
EXEC SP_InsertQuestion
    @Text = 'Test Question',
    @Mark = 5,
    @Type = 'MCQ',
    @CourseID = 99999;

-- TEST 1: Valid Update
EXEC SP_UpdateQuestion
    @QuestionID = 1,
    @Text = 'What is a Primary Key?',
    @Mark = 10,
    @Type = 'MCQ',
    @CourseID = 1;

-- TEST 2: Question Not Found
EXEC SP_UpdateQuestion
    @QuestionID = 99999,
    @Text = 'Test',
    @Mark = 5,
    @Type = 'MCQ',
    @CourseID = 1;

-- TEST 3: Invalid CourseID
EXEC SP_UpdateQuestion
    @QuestionID = 1,
    @Text = 'Test',
    @Mark = 5,
    @Type = 'MCQ',
    @CourseID = 99999;

-- TEST 1: Question Not Found
EXEC SP_DeleteQuestion @QuestionID = 99999;

-- TEST 2: Delete Question
EXEC SP_DeleteQuestion @QuestionID = 17;

-- TEST 3: Verify Delete
EXEC SP_SelectQuestion;

----------------------------------------------------Exam----------------------------------------------------
-- TEST SELECT
EXEC SP_SelectExam;


-- TEST 1: Valid INSERT
-- Select two existing questions that belong to Course 1.
DECLARE @QuestionIDs QuestionIDList;

INSERT INTO @QuestionIDs (QuestionID)
SELECT TOP 2 QuestionID
FROM Question
WHERE CourseID = 1
ORDER BY QuestionID;

DECLARE @CreatedExam TABLE (ExamID INT);

INSERT INTO @CreatedExam
EXEC SP_InsertExam
    @ExamDate = '2026-12-25 10:00:00',
    @Duration = 30,
    @CourseID = 1,
    @QuestionIDs = @QuestionIDs;

DECLARE @NewExamID INT;
SELECT @NewExamID = ExamID FROM @CreatedExam;

-- Verify the inserted Exam and its Includes records.
EXEC SP_SelectExam;
EXEC SP_SelectIncludes;


-- TEST 2: Invalid CourseID
DECLARE @InvalidCourseQuestions dbo.QuestionIDList;

INSERT INTO @InvalidCourseQuestions (QuestionID)
SELECT TOP 1 QuestionID
FROM Question
WHERE CourseID = 1;

EXEC SP_InsertExam
    @ExamDate = '2026-12-25 10:00:00',
    @Duration = 30,
    @CourseID = 99999,
    @QuestionIDs = @InvalidCourseQuestions;


-- TEST 3: Invalid QuestionID
DECLARE @InvalidQuestionIDs dbo.QuestionIDList;

INSERT INTO @InvalidQuestionIDs (QuestionID)
VALUES (99999);

EXEC SP_InsertExam
    @ExamDate = '2026-12-25 10:00:00',
    @Duration = 30,
    @CourseID = 1,
    @QuestionIDs = @InvalidQuestionIDs;


-- TEST 4: Question Does Not Belong to Course
DECLARE @WrongCourseQuestions dbo.QuestionIDList;

INSERT INTO @WrongCourseQuestions (QuestionID)
SELECT TOP 1 QuestionID
FROM Question
WHERE CourseID <> 1;

EXEC SP_InsertExam
    @ExamDate = '2026-12-25 10:00:00',
    @Duration = 30,
    @CourseID = 1,
    @QuestionIDs = @WrongCourseQuestions;


-- TEST 5: Invalid ExamID
EXEC SP_UpdateExam
    @ExamID = 99999,
    @ExamDate = '2026-12-26 10:00:00',
    @Duration = 60,
    @CourseID = 1;


-- TEST 6: Valid UPDATE
EXEC SP_UpdateExam
    @ExamID = @NewExamID,
    @ExamDate = '2026-12-26 10:00:00',
    @Duration = 60,
    @CourseID = 1;


-- TEST 7: DELETE Exam
-- Expected: fail if related Includes records exist.
DECLARE @QuestionIDs QuestionIDList;

INSERT INTO @QuestionIDs (QuestionID)
SELECT TOP 2 QuestionID
FROM Question
WHERE CourseID = 1
ORDER BY QuestionID;

DECLARE @CreatedExam TABLE (ExamID INT);

INSERT INTO @CreatedExam
EXEC SP_InsertExam
    @ExamDate = '2026-12-25 10:00:00',
    @Duration = 30,
    @CourseID = 1,
    @QuestionIDs = @QuestionIDs;

DECLARE @NewExamID INT;
SELECT @NewExamID = ExamID FROM @CreatedExam;
EXEC SP_DeleteExam
    @ExamID = @NewExamID;


-- TEST 8: Verify
EXEC SP_SelectExam;
----------------------------------------------------Choice----------------------------------------------------
-- TEST SELECT
EXEC SP_SelectChoice;

-- TEST 1: Valid Insert
EXEC SP_InsertChoice
    @QuestionID = 19,
    @ChoiceNumber = 2,
    @Text = 'the standard programming language used to store, retrieve, update, and manage data in relational databases',
    @IsCorrect = 1;

-- TEST 2: Invalid QuestionID
EXEC SP_InsertChoice
    @QuestionID = 99999,
    @ChoiceNumber = 1,
    @Text = 'false',
    @IsCorrect = 0;

-- TEST 3: Duplicate Choice
EXEC SP_InsertChoice
    @QuestionID = 19,
    @ChoiceNumber = 2,
    @Text = 'Duplicate Choice',
    @IsCorrect = 0;

-- TEST 3: Duplicate Correct choice
EXEC SP_InsertChoice
    @QuestionID = 19,
    @ChoiceNumber = 3,
    @Text = 'Duplicate Choice',
    @IsCorrect = 1;

-- TEST 1: Valid Update
EXEC SP_UpdateChoice
    @QuestionID = 19,
    @ChoiceNumber = 2,
    @Text = 'Microsoft SQL Server',
    @IsCorrect = 1;

-- TEST 2: Choice Not Found
EXEC SP_UpdateChoice
    @QuestionID = 99999,
    @ChoiceNumber = 99,
    @Text = 'Test Choice',
    @IsCorrect = 0;

-- TEST 3: Duplicate Correct choice
EXEC SP_UpdateChoice
    @QuestionID = 19,
    @ChoiceNumber = 1,
    @Text = 'Microsoft SQL Server',
    @IsCorrect = 1;

-- TEST 1: Choice Not Found
EXEC SP_DeleteChoice
    @QuestionID = 99999,
    @ChoiceNumber = 99;

-- TEST 2: Delete Choice With Related Records
-- Expected: Error 50045
-- Use a Choice referenced by another table.
EXEC SP_DeleteChoice
    @QuestionID = 1,
    @ChoiceNumber = 1;

-- TEST 3: Delete Choice Without Related Records
-- Use an existing Choice that has no related records.
EXEC SP_DeleteChoice
    @QuestionID = 19,
    @ChoiceNumber = 1;

-- TEST 4: Verify Delete
EXEC SP_SelectChoice;

----------------------------------------------------Includes----------------------------------------------------

----------------------------------------------------Takes----------------------------------------------------
-- TEST SELECT
EXEC SP_SelectTakes;

-- TEST 1: Valid Insert (Mark = NULL)
EXEC SP_InsertTakes
    @StudentID = 3,
    @ExamID = 2,
    @Mark = NULL;

-- TEST 2: Invalid StudentID
EXEC SP_InsertTakes
    @StudentID = 99999,
    @ExamID = 1,
    @Mark = NULL;

-- TEST 3: Invalid ExamID
EXEC SP_InsertTakes
    @StudentID = 1,
    @ExamID = 99999,
    @Mark = NULL;

-- TEST 4: Duplicate Attempt
EXEC SP_InsertTakes
    @StudentID = 3,
    @ExamID = 2,
    @Mark = NULL;

-- TEST 1: Valid Update
EXEC SP_UpdateTakes
    @StudentID = 3,
    @ExamID = 2,
    @Mark = 85.50;

-- TEST 2: Exam Attempt Not Found
EXEC SP_UpdateTakes
    @StudentID = 99999,
    @ExamID = 99999,
    @Mark = 85.50;

-- TEST 3: Update Mark to NULL
-- This tests whether Mark allows NULL.
EXEC SP_UpdateTakes
    @StudentID = 3,
    @ExamID = 2,
    @Mark = NULL;

-- TEST 1: Exam Attempt Not Found
EXEC SP_DeleteTakes
    @StudentID = 99999,
    @ExamID = 99999;

-- TEST 2: Valid Delete
EXEC SP_DeleteTakes
    @StudentID = 3,
    @ExamID = 2;

-- TEST 3: Verify Delete
EXEC SP_SelectTakes;

----------------------------------------------------Answers----------------------------------------------------
-- TEST SELECT
EXEC SP_SelectAnswers;

-- TEST 1: Invalid Insert (Duplicate)
EXEC SP_InsertAnswer
    @StudentID = 7 ,
    @ExamID = 2,
    @QuestionID = 3,
    @ChoiceNumber = 2,
    @IsCorrect = 1,
    @Mark = 0;

-- TEST 2: Invalid Insert (Invalid reference)
EXEC SP_InsertAnswer
    @StudentID =2 ,
    @ExamID = 2,
    @QuestionID = 2,
    @ChoiceNumber = 2,
    @IsCorrect = 1,
    @Mark = 0;

-- TEST 3: Invalid StudentID
EXEC SP_InsertAnswer
    @StudentID = 99999,
    @ExamID = 1,
    @QuestionID = 1,
    @ChoiceNumber = 1,
    @IsCorrect = 1,
    @Mark = 1;

-- TEST 4: Invalid ExamID
EXEC SP_InsertAnswer
    @StudentID = 1,
    @ExamID = 99999,
    @QuestionID = 1,
    @ChoiceNumber = 1,
    @IsCorrect = 1,
    @Mark = 5;

-- TEST 5: Invalid QuestionID
EXEC SP_InsertAnswer
    @StudentID = 1,
    @ExamID = 1,
    @QuestionID = 99999,
    @ChoiceNumber = 1,
    @IsCorrect = 1,
    @Mark = 5;

-- TEST 6: Valid INSERT
--EXEC SP_InsertAnswer
--    @StudentID = 1,
--    @ExamID = 1,
--    @QuestionID = 19,
--    @ChoiceNumber = 1,
--    @IsCorrect = 1,
--    @Mark = 5;

-- TEST 1: Valid Update
EXEC SP_UpdateAnswer
    @ID = 2,
    @ChoiceNumber = 2,
    @IsCorrect = 0,
    @Mark = 0;

-- TEST 2: Answer Not Found
EXEC SP_UpdateAnswer
    @ID = 99999,
    @ChoiceNumber = 1,
    @IsCorrect = 1,
    @Mark = 5;

-- TEST 3: Update Nullable Columns
EXEC SP_UpdateAnswer
    @ID = 2,
    @ChoiceNumber = NULL,
    @IsCorrect = NULL,
    @Mark = NULL;

-- TEST 1: Answer Not Found
EXEC SP_DeleteAnswer
    @ID = 99999;

-- TEST 2: Valid Delete
EXEC SP_DeleteAnswer
    @ID = 2;

-- TEST 3: Verify Delete
EXEC SP_SelectAnswers;