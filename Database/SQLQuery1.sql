
-- SELECT
CREATE OR ALTER PROCEDURE SP_SelectInstructor
AS
BEGIN
    SET NOCOUNT ON;

    SELECT InstructorID, DeptID, BranchID,
           Fname, Lname, Email, Phone,
           Degree, Gender, Salary, HireDate
    FROM Instructor;
END;
GO

-- INSERT
CREATE OR ALTER PROCEDURE SP_InsertInstructor
    @DeptID INT,
    @BranchID INT,
    @Fname VARCHAR(50),
    @Lname VARCHAR(50),
    @Email VARCHAR(100),
    @HashPassword VARCHAR(255),
    @Phone VARCHAR(20) = NULL,
    @Degree VARCHAR(50) = NULL,
    @Gender VARCHAR(10),
    @Salary DECIMAL(10,2),
    @HireDate DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        INSERT INTO Instructor
        (
            DeptID, BranchID, Fname, Lname,
            Email, HashPassword, Phone, Degree,
            Gender, Salary, HireDate
        )
        VALUES
        (
            @DeptID, @BranchID, @Fname, @Lname,
            @Email, @HashPassword, @Phone, @Degree,
            @Gender, @Salary, @HireDate
        );
    END TRY
    BEGIN CATCH
        THROW;
    END CATCH
END;
GO

-- UPDATE
CREATE OR ALTER PROCEDURE SP_UpdateInstructor
    @InstructorID INT,
    @DeptID INT,
    @BranchID INT,
    @Fname VARCHAR(50),
    @Lname VARCHAR(50),
    @Email VARCHAR(100),
    @Phone VARCHAR(20) = NULL,
    @Degree VARCHAR(50) = NULL,
    @Gender VARCHAR(10),
    @Salary DECIMAL(10,2),
    @HireDate DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        UPDATE Instructor
        SET DeptID = @DeptID,
            BranchID = @BranchID,
            Fname = @Fname,
            Lname = @Lname,
            Email = @Email,
            Phone = @Phone,
            Degree = @Degree,
            Gender = @Gender,
            Salary = @Salary,
            HireDate = @HireDate
        WHERE InstructorID = @InstructorID;

        IF @@ROWCOUNT = 0
            THROW 50001, 'Instructor not found.', 1;
    END TRY
    BEGIN CATCH
        THROW;
    END CATCH
END;
GO

-- DELETE
CREATE  PROCEDURE SP_DeleteInstructor
    @InstructorID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        DELETE FROM Instructor
        WHERE InstructorID = @InstructorID;

        IF @@ROWCOUNT = 0
            THROW 50002, 'Instructor not found.', 1;
    END TRY
    BEGIN CATCH
        THROW;
    END CATCH
END;
GO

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
    @InstructorID = 1;
    select * from Instructor;






    go
-- SELECT
CREATE PROCEDURE SP_SelectStudent
AS
BEGIN
    SET NOCOUNT ON;

    SELECT StudentID, DeptID, BranchID,
           Fname, Lname, Email, Phone,
           Address, Gender, BirthDate
    FROM Student;
END;
GO

CREATE OR ALTER PROCEDURE SP_InsertStudent
    @DeptID INT,
    @BranchID INT,
    @Fname VARCHAR(50),
    @Lname VARCHAR(50),
    @Email VARCHAR(100),
    @HashPassword VARCHAR(255),
    @Phone VARCHAR(20) = NULL,
    @Address VARCHAR(200) = NULL,
    @Gender VARCHAR(10),
    @BirthDate DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        IF NOT EXISTS
        (
            SELECT 1
            FROM Department_Branch
            WHERE DeptID = @DeptID
              AND BranchID = @BranchID
        )
            THROW 50010, 'Invalid Department or Branch combination.', 1;

        INSERT INTO Student
        (
            DeptID, BranchID, Fname, Lname,
            Email, HashPassword, Phone,
            Address, Gender, BirthDate
        )
        VALUES
        (
            @DeptID, @BranchID, @Fname, @Lname,
            @Email, @HashPassword, @Phone,
            @Address, @Gender, @BirthDate
        );

        SELECT CAST(SCOPE_IDENTITY() AS INT) AS StudentID;

    END TRY
    BEGIN CATCH

        IF ERROR_NUMBER() = 547
            THROW 50010, 'Invalid Department or Branch combination.', 1;

        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 50011, 'Email already exists.', 1;

        ELSE
            THROW;

    END CATCH
END;
GO
GO
-- UPDATE
CREATE OR ALTER PROCEDURE SP_UpdateStudent
    @StudentID INT,
    @DeptID INT,
    @BranchID INT,
    @Fname VARCHAR(50),
    @Lname VARCHAR(50),
    @Email VARCHAR(100),
    @Phone VARCHAR(20) = NULL,
    @Address VARCHAR(200) = NULL,
    @Gender VARCHAR(10),
    @BirthDate DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        IF NOT EXISTS
        (
            SELECT 1
            FROM Student
            WHERE StudentID = @StudentID
        )
            THROW 50012, 'Student not found.', 1;

        IF NOT EXISTS
        (
            SELECT 1
            FROM Department_Branch
            WHERE DeptID = @DeptID
              AND BranchID = @BranchID
        )
            THROW 50010, 'Invalid Department or Branch combination.', 1;

        UPDATE Student
        SET DeptID = @DeptID,
            BranchID = @BranchID,
            Fname = @Fname,
            Lname = @Lname,
            Email = @Email,
            Phone = @Phone,
            Address = @Address,
            Gender = @Gender,
            BirthDate = @BirthDate
        WHERE StudentID = @StudentID;

    END TRY
    BEGIN CATCH

        IF ERROR_NUMBER() = 547
            THROW 50010, 'Invalid Department or Branch combination.', 1;

        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 50011, 'Email already exists.', 1;

        ELSE
            THROW;

    END CATCH
END;
GO

-- DELETE
CREATE OR ALTER PROCEDURE SP_DeleteStudent
    @StudentID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        IF NOT EXISTS
        (
            SELECT 1
            FROM Student
            WHERE StudentID = @StudentID
        )
            THROW 50004, 'Student not found.', 1;

        DELETE FROM Student
        WHERE StudentID = @StudentID;

    END TRY
    BEGIN CATCH

        IF ERROR_NUMBER() = 547
            THROW 50013, 'Cannot delete this student because related records exist.', 1;

        ELSE
            THROW;

    END CATCH
END;
GO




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
    @StudentID = 1,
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
    @StudentID = 1;




    EXEC SP_InsertStudent
    @DeptID = 99999,
    @BranchID = 1,
    @Fname = 'Test',
    @Lname = 'Student',
    @Email = 'test.fk@iti.com',
    @HashPassword = 'hashed_password',
    @Gender = 'Male';






    EXEC SP_UpdateStudent
    @StudentID = 1,
    @DeptID = 1,
    @BranchID = 1,
    @Fname = 'Ahmed',
    @Lname = 'Mohamed',
    @Email = 'ahmed.updated@iti.com',
    @Phone = '01012345678',
    @Address = 'Assiut',
    @Gender = 'Male',
    @BirthDate = '2002-05-15';


    EXEC SP_DeleteStudent
    @StudentID = 99999;











    
------------------------------------------------------------
-- TOPIC CRUD
------------------------------------------------------------

-- 1. SELECT
CREATE OR ALTER PROCEDURE SP_SelectTopic
AS
BEGIN
    SET NOCOUNT ON;

    SELECT TopicID, Name, CourseID
    FROM Topic;
END;
GO

-- TEST SELECT
EXEC SP_SelectTopic;
GO


------------------------------------------------------------
-- 2. INSERT
CREATE OR ALTER PROCEDURE SP_InsertTopic
    @Name VARCHAR(100),
    @CourseID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        INSERT INTO Topic (Name, CourseID)
        VALUES (@Name, @CourseID);

        SELECT CAST(SCOPE_IDENTITY() AS INT) AS TopicID;

    END TRY
    BEGIN CATCH

        IF ERROR_NUMBER() = 547
            THROW 50020, 'The selected Course does not exist.', 1;
        ELSE
            THROW;

    END CATCH
END;
GO

-- TEST INSERT: VALID
EXEC SP_InsertTopic
    @Name = 'Database Fundamentals',
    @CourseID = 1;
GO

-- TEST INSERT: INVALID COURSE
EXEC SP_InsertTopic
    @Name = 'Testing Topic',
    @CourseID = 99999;
GO


------------------------------------------------------------
-- 3. UPDATE
CREATE OR ALTER PROCEDURE SP_UpdateTopic
    @TopicID INT,
    @Name VARCHAR(100),
    @CourseID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        IF NOT EXISTS
        (
            SELECT 1
            FROM Topic
            WHERE TopicID = @TopicID
        )
            THROW 50005, 'Topic not found.', 1;

        IF NOT EXISTS
        (
            SELECT 1
            FROM Course
            WHERE CourseID = @CourseID
        )
            THROW 50020, 'The selected Course does not exist.', 1;

        UPDATE Topic
        SET Name = @Name,
            CourseID = @CourseID
        WHERE TopicID = @TopicID;

    END TRY
    BEGIN CATCH

        IF ERROR_NUMBER() = 547
            THROW 50020, 'The selected Course does not exist.', 1;
        ELSE
            THROW;

    END CATCH
END;
GO

-- TEST UPDATE: VALID
EXEC SP_UpdateTopic
    @TopicID = 1,
    @Name = 'Advanced Database',
    @CourseID = 1;
GO

-- TEST UPDATE: TOPIC NOT FOUND
EXEC SP_UpdateTopic
    @TopicID = 99999,
    @Name = 'Test Topic',
    @CourseID = 1;
GO

-- TEST UPDATE: INVALID COURSE
EXEC SP_UpdateTopic
    @TopicID = 1,
    @Name = 'Test Topic',
    @CourseID = 99999;
GO


------------------------------------------------------------
-- 4. DELETE
CREATE OR ALTER PROCEDURE SP_DeleteTopic
    @TopicID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        IF NOT EXISTS
        (
            SELECT 1
            FROM Topic
            WHERE TopicID = @TopicID
        )
            THROW 50006, 'Topic not found.', 1;

        DELETE FROM Topic
        WHERE TopicID = @TopicID;

    END TRY
    BEGIN CATCH

        IF ERROR_NUMBER() = 547
            THROW 50021, 'Cannot delete this Topic because related records exist.', 1;
        ELSE
            THROW;

    END CATCH
END;
GO

-- TEST DELETE: TOPIC NOT FOUND
EXEC SP_DeleteTopic
    @TopicID = 99999;
GO

-- TEST DELETE: TOPIC WITH ENROLLMENTS
SELECT T.TopicID, T.Name
FROM Topic T
WHERE EXISTS
(
    SELECT 1
    FROM Enrollment E
    WHERE E.TopicID = T.TopicID
);
GO

-- TEST DELETE: VALID
-- Use a TopicID that has no related records.
EXEC SP_DeleteTopic
    @TopicID = 1;
GO










------------------------------------------------------------
-- TEACHES CRUD
------------------------------------------------------------

-- 1. SELECT
CREATE OR ALTER PROCEDURE SP_SelectTeaches
AS
BEGIN
    SET NOCOUNT ON;

    SELECT CourseID, BranchID, DeptID, InstructorID
    FROM Teaches;
END;
GO

-- TEST SELECT
EXEC SP_SelectTeaches;
GO


------------------------------------------------------------
-- 2. INSERT
CREATE OR ALTER PROCEDURE SP_InsertTeaches
    @CourseID INT,
    @BranchID INT,
    @DeptID INT,
    @InstructorID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        INSERT INTO Teaches
            (CourseID, BranchID, DeptID, InstructorID)
        VALUES
            (@CourseID, @BranchID, @DeptID, @InstructorID);

    END TRY
    BEGIN CATCH

        IF ERROR_NUMBER() = 547
            THROW 50030, 'Invalid Course, Branch, Department or Instructor reference.', 1;

        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 50031, 'This teaching assignment already exists.', 1;

        ELSE
            THROW;

    END CATCH
END;
GO

-- TEST INSERT: VALID
EXEC SP_InsertTeaches
    @CourseID = 1,
    @BranchID = 1,
    @DeptID = 1,
    @InstructorID = 1;
GO

-- TEST INSERT: INVALID FOREIGN KEY
EXEC SP_InsertTeaches
    @CourseID = 99999,
    @BranchID = 1,
    @DeptID = 1,
    @InstructorID = 1;
GO

-- TEST INSERT: DUPLICATE ASSIGNMENT
-- Execute only if the previous valid INSERT succeeded.
EXEC SP_InsertTeaches
    @CourseID = 1,
    @BranchID = 1,
    @DeptID = 1,
    @InstructorID = 1;
GO


------------------------------------------------------------
-- 3. DELETE
CREATE OR ALTER PROCEDURE SP_DeleteTeaches
    @CourseID INT,
    @BranchID INT,
    @DeptID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        DELETE FROM Teaches
        WHERE CourseID = @CourseID
          AND BranchID = @BranchID
          AND DeptID = @DeptID;

        IF @@ROWCOUNT = 0
            THROW 50007, 'Teaching assignment not found.', 1;

    END TRY
    BEGIN CATCH

        IF ERROR_NUMBER() = 547
            THROW 50032, 'Cannot delete this teaching assignment because related records exist.', 1;

        ELSE
            THROW;

    END CATCH
END;
GO

-- TEST DELETE: NOT FOUND
EXEC SP_DeleteTeaches
    @CourseID = 99999,
    @BranchID = 1,
    @DeptID = 1;
GO

-- TEST DELETE: VALID
EXEC SP_DeleteTeaches
    @CourseID = 1,
    @BranchID = 1,
    @DeptID = 1;
GO

-- TEST DELETE: VERIFY
EXEC SP_SelectTeaches;
GO







------------------------------------------------------------
-- ENROLLMENT CRUD
------------------------------------------------------------

-- 1. SELECT
CREATE OR ALTER PROCEDURE SP_SelectEnrollment
AS
BEGIN
    SET NOCOUNT ON;

    SELECT StudentID, CourseID, Grade
    FROM Enrollment;
END;
GO

-- TEST SELECT
EXEC SP_SelectEnrollment;
GO


------------------------------------------------------------
-- 2. INSERT
CREATE OR ALTER PROCEDURE SP_InsertEnrollment
    @StudentID INT,
    @CourseID INT,
    @Grade DECIMAL(5,2) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        INSERT INTO Enrollment
            (StudentID, CourseID, Grade)
        VALUES
            (@StudentID, @CourseID, @Grade);

    END TRY
    BEGIN CATCH

        IF ERROR_NUMBER() = 547
            THROW 50040, 'Invalid Student or Course reference.', 1;

        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 50041, 'This student is already enrolled in this course.', 1;

        ELSE
            THROW;

    END CATCH
END;
GO

-- TEST INSERT: VALID
EXEC SP_InsertEnrollment
    @StudentID = 2,
    @CourseID = 2,
    @Grade = NULL;
GO

-- TEST INSERT: INVALID STUDENT OR COURSE
EXEC SP_InsertEnrollment
    @StudentID = 99999,
    @CourseID = 1,
    @Grade = NULL;
GO

-- TEST INSERT: DUPLICATE ENROLLMENT
-- Execute only if the previous valid INSERT succeeded.
EXEC SP_InsertEnrollment
    @StudentID = 2,
    @CourseID = 2,
    @Grade = NULL;
GO


------------------------------------------------------------
-- 3. UPDATE
CREATE OR ALTER PROCEDURE SP_UpdateEnrollment
    @StudentID INT,
    @CourseID INT,
    @Grade DECIMAL(5,2)
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        IF NOT EXISTS
        (
            SELECT 1
            FROM Enrollment
            WHERE StudentID = @StudentID
              AND CourseID = @CourseID
        )
            THROW 50008, 'Enrollment not found.', 1;

        UPDATE Enrollment
        SET Grade = @Grade
        WHERE StudentID = @StudentID
          AND CourseID = @CourseID;

    END TRY
    BEGIN CATCH

        IF ERROR_NUMBER() = 547
            THROW 50042, 'Invalid Grade value.', 1;

        ELSE
            THROW;

    END CATCH
END;
GO

-- TEST UPDATE: VALID
EXEC SP_UpdateEnrollment
    @StudentID = 2,
    @CourseID = 2,
    @Grade = 95.50;
GO

-- TEST UPDATE: ENROLLMENT NOT FOUND
EXEC SP_UpdateEnrollment
    @StudentID = 99999,
    @CourseID = 2,
    @Grade = 90;
GO

-- TEST UPDATE: NULL GRADE
-- This tests whether the Grade column allows NULL.
EXEC SP_UpdateEnrollment
    @StudentID = 2,
    @CourseID = 2,
    @Grade = NULL;
GO


------------------------------------------------------------
-- 4. DELETE
CREATE OR ALTER PROCEDURE SP_DeleteEnrollment
    @StudentID INT,
    @CourseID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        DELETE FROM Enrollment
        WHERE StudentID = @StudentID
          AND CourseID = @CourseID;

        IF @@ROWCOUNT = 0
            THROW 50009, 'Enrollment not found.', 1;

    END TRY
    BEGIN CATCH

        IF ERROR_NUMBER() = 547
            THROW 50043, 'Cannot delete this enrollment because related records exist.', 1;

        ELSE
            THROW;

    END CATCH
END;
GO

-- TEST DELETE: ENROLLMENT NOT FOUND
EXEC SP_DeleteEnrollment
    @StudentID = 99999,
    @CourseID = 1;
GO

-- TEST DELETE: VALID
EXEC SP_DeleteEnrollment
    @StudentID = 2,
    @CourseID = 2;
GO

-- TEST DELETE: VERIFY
EXEC SP_SelectEnrollment;
GO


------------------------------------------------------------
-- Question CRUD
------------------------------------------------------------

CREATE OR ALTER PROCEDURE SP_SelectQuestion
AS
BEGIN
    SET NOCOUNT ON;

    SELECT QuestionID, Text, Mark, Type, CourseID
    FROM Question;
END;
GO

-- TEST
EXEC SP_SelectQuestion;
GO


CREATE OR ALTER PROCEDURE SP_InsertQuestion
    @Text VARCHAR(500),
    @Mark DECIMAL(5,2),
    @Type VARCHAR(3),
    @CourseID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        INSERT INTO Question (Text, Mark, Type, CourseID)
        VALUES (@Text, @Mark, @Type, @CourseID);

        SELECT CAST(SCOPE_IDENTITY() AS INT) AS QuestionID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50020, 'Invalid Course reference or Question constraint violation.', 1;
        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 50021, 'Duplicate Question record.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- TEST 1: Valid Insert
EXEC SP_InsertQuestion
    @Text = 'What is SQL?',
    @Mark = 5,
    @Type = 'MCQ',
    @CourseID = 1;
GO

-- TEST 2: Invalid CourseID
EXEC SP_InsertQuestion
    @Text = 'Test Question',
    @Mark = 5,
    @Type = 'MCQ',
    @CourseID = 99999;
GO
--------------------------------------------
CREATE OR ALTER PROCEDURE SP_UpdateQuestion
    @QuestionID INT,
    @Text VARCHAR(500),
    @Mark DECIMAL(5,2),
    @Type VARCHAR(3),
    @CourseID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Question
            WHERE QuestionID = @QuestionID
        )
            THROW 50022, 'Question not found.', 1;

        UPDATE Question
        SET Text = @Text,
            Mark = @Mark,
            Type = @Type,
            CourseID = @CourseID
        WHERE QuestionID = @QuestionID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50023, 'Invalid Course reference or Question constraint violation.', 1;
        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 50024, 'Duplicate Question record.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- TEST 1: Valid Update
EXEC SP_UpdateQuestion
    @QuestionID = 1,
    @Text = 'What is a Primary Key?',
    @Mark = 10,
    @Type = 'MCQ',
    @CourseID = 1;
GO

-- TEST 2: Question Not Found
EXEC SP_UpdateQuestion
    @QuestionID = 99999,
    @Text = 'Test',
    @Mark = 5,
    @Type = 'MCQ',
    @CourseID = 1;
GO

-- TEST 3: Invalid CourseID
EXEC SP_UpdateQuestion
    @QuestionID = 1,
    @Text = 'Test',
    @Mark = 5,
    @Type = 'MCQ',
    @CourseID = 99999;
GO
------------------------------------------------
CREATE OR ALTER PROCEDURE SP_DeleteQuestion
    @QuestionID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Question
            WHERE QuestionID = @QuestionID
        )
            THROW 50025, 'Question not found.', 1;

        DELETE FROM Question
        WHERE QuestionID = @QuestionID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50026, 'Cannot delete this Question because related records exist.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- TEST 1: Question Not Found
EXEC SP_DeleteQuestion @QuestionID = 99999;
GO

-- TEST 2: Delete Question
EXEC SP_DeleteQuestion @QuestionID = 2;
GO

-- TEST 3: Verify Delete
EXEC SP_SelectQuestion;
GO

----------------------------------
--Exam
-- =============================================
-- 1. SELECT
-- =============================================

CREATE OR ALTER PROCEDURE SP_SelectExam
AS
BEGIN
    SET NOCOUNT ON;

    SELECT ExamID, ExamDate, Duration,
           TotalMark, NumOfMCQ, NumOfTF, CourseID
    FROM Exam;
END;
GO

-- TEST
EXEC SP_SelectExam;
GO


-- =============================================
-- 2. INSERT
-- =============================================

CREATE OR ALTER PROCEDURE SP_InsertExam
    @ExamDate DATETIME,
    @Duration INT,
    @TotalMark DECIMAL(5,2) = NULL,
    @NumOfMCQ INT = 0,
    @NumOfTF INT = 0,
    @CourseID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        INSERT INTO Exam
        (
            ExamDate, Duration, TotalMark,
            NumOfMCQ, NumOfTF, CourseID
        )
        VALUES
        (
            @ExamDate, @Duration, @TotalMark,
            @NumOfMCQ, @NumOfTF, @CourseID
        );

        SELECT CAST(SCOPE_IDENTITY() AS INT) AS ExamID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50030, 'Invalid Course reference or Exam constraint violation.', 1;
        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 50031, 'Duplicate Exam record.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- TEST 1: Valid Insert
EXEC SP_InsertExam
    @ExamDate = '2026-12-25 10:00:00',
    @Duration = 120,
    @TotalMark = 100,
    @NumOfMCQ = 15,
    @NumOfTF = 5,
    @CourseID = 1;
GO

-- TEST 2: Invalid CourseID
EXEC SP_InsertExam
    @ExamDate = '2026-12-25 10:00:00',
    @Duration = 120,
    @TotalMark = 100,
    @NumOfMCQ = 15,
    @NumOfTF = 5,
    @CourseID = 99999;
GO


-- =============================================
-- 3. UPDATE
-- =============================================

CREATE OR ALTER PROCEDURE SP_UpdateExam
    @ExamID INT,
    @ExamDate DATETIME,
    @Duration INT,
    @TotalMark DECIMAL(5,2) = NULL,
    @NumOfMCQ INT = 0,
    @NumOfTF INT = 0,
    @CourseID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Exam
            WHERE ExamID = @ExamID
        )
            THROW 50032, 'Exam not found.', 1;

        UPDATE Exam
        SET ExamDate = @ExamDate,
            Duration = @Duration,
            TotalMark = @TotalMark,
            NumOfMCQ = @NumOfMCQ,
            NumOfTF = @NumOfTF,
            CourseID = @CourseID
        WHERE ExamID = @ExamID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50033, 'Invalid Course reference or Exam constraint violation.', 1;
        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 50034, 'Duplicate Exam record.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- TEST 1: Valid Update
EXEC SP_UpdateExam
    @ExamID = 1,
    @ExamDate = '2026-12-26 10:00:00',
    @Duration = 90,
    @TotalMark = 100,
    @NumOfMCQ = 10,
    @NumOfTF = 10,
    @CourseID = 1;
GO

-- TEST 2: Exam Not Found
EXEC SP_UpdateExam
    @ExamID = 99999,
    @ExamDate = '2026-12-26 10:00:00',
    @Duration = 90,
    @TotalMark = 100,
    @NumOfMCQ = 10,
    @NumOfTF = 10,
    @CourseID = 1;
GO

-- TEST 3: Invalid CourseID
EXEC SP_UpdateExam
    @ExamID = 1,
    @ExamDate = '2026-12-26 10:00:00',
    @Duration = 90,
    @TotalMark = 100,
    @NumOfMCQ = 10,
    @NumOfTF = 10,
    @CourseID = 99999;
GO


-- =============================================
-- 4. DELETE
-- =============================================

CREATE OR ALTER PROCEDURE SP_DeleteExam
    @ExamID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Exam
            WHERE ExamID = @ExamID
        )
            THROW 50035, 'Exam not found.', 1;

        DELETE FROM Exam
        WHERE ExamID = @ExamID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50036, 'Cannot delete this Exam because related records exist.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- TEST 1: Exam Not Found
EXEC SP_DeleteExam
    @ExamID = 99999;
GO

-- TEST 2: Delete Exam With Related Records
-- Expected: Error 50036
EXEC SP_DeleteExam
    @ExamID = 1;
GO

-- TEST 3: Delete Exam Without Related Records
EXEC SP_DeleteExam
    @ExamID = 2;
GO

-- TEST 4: Verify Delete
EXEC SP_SelectExam;
GO



------------------------------------------------------

-- =============================================
-- 1. SELECT
-- =============================================

CREATE OR ALTER PROCEDURE SP_SelectChoice
AS
BEGIN
    SET NOCOUNT ON;

    SELECT QuestionID, ChoiceNumber, Text, IsCorrect
    FROM Choice;
END;
GO

-- TEST
EXEC SP_SelectChoice;
GO


-- =============================================
-- 2. INSERT
-- =============================================

CREATE OR ALTER PROCEDURE SP_InsertChoice
    @QuestionID INT,
    @ChoiceNumber INT,
    @Text VARCHAR(300),
    @IsCorrect BIT = 0
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        INSERT INTO Choice
            (QuestionID, ChoiceNumber, Text, IsCorrect)
        VALUES
            (@QuestionID, @ChoiceNumber, @Text, @IsCorrect);
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50040, 'Invalid Question reference or Choice constraint violation.', 1;
        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 50041, 'This Choice number already exists for this Question.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- TEST 1: Valid Insert
EXEC SP_InsertChoice
    @QuestionID = 17,
    @ChoiceNumber = 2,
    @Text = 'true',
    @IsCorrect = 1;
GO

-- TEST 2: Invalid QuestionID
EXEC SP_InsertChoice
    @QuestionID = 99999,
    @ChoiceNumber = 1,
    @Text = 'false',
    @IsCorrect = 0;
GO

-- TEST 3: Duplicate Choice
EXEC SP_InsertChoice
    @QuestionID = 17,
    @ChoiceNumber = 2,
    @Text = 'Duplicate Choice',
    @IsCorrect = 0;
GO


-- =============================================
-- 3. UPDATE
-- =============================================

CREATE OR ALTER PROCEDURE SP_UpdateChoice
    @QuestionID INT,
    @ChoiceNumber INT,
    @Text VARCHAR(300),
    @IsCorrect BIT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Choice
            WHERE QuestionID = @QuestionID
              AND ChoiceNumber = @ChoiceNumber
        )
            THROW 50042, 'Choice not found.', 1;

        UPDATE Choice
        SET Text = @Text,
            IsCorrect = @IsCorrect
        WHERE QuestionID = @QuestionID
          AND ChoiceNumber = @ChoiceNumber;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50043, 'Choice constraint violation.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- TEST 1: Valid Update
EXEC SP_UpdateChoice
    @QuestionID = 17,
    @ChoiceNumber = 2,
    @Text = 'Microsoft SQL Server',
    @IsCorrect = 1;
GO

-- TEST 2: Choice Not Found
EXEC SP_UpdateChoice
    @QuestionID = 99999,
    @ChoiceNumber = 99,
    @Text = 'Test Choice',
    @IsCorrect = 0;
GO


-- =============================================
-- 4. DELETE
-- =============================================

CREATE OR ALTER PROCEDURE SP_DeleteChoice
    @QuestionID INT,
    @ChoiceNumber INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Choice
            WHERE QuestionID = @QuestionID
              AND ChoiceNumber = @ChoiceNumber
        )
            THROW 50044, 'Choice not found.', 1;

        DELETE FROM Choice
        WHERE QuestionID = @QuestionID
          AND ChoiceNumber = @ChoiceNumber;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50045, 'Cannot delete this Choice because related records exist.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- TEST 1: Choice Not Found
EXEC SP_DeleteChoice
    @QuestionID = 99999,
    @ChoiceNumber = 99;
GO

-- TEST 2: Delete Choice With Related Records
-- Expected: Error 50045
-- Use a Choice referenced by another table.
EXEC SP_DeleteChoice
    @QuestionID = 1,
    @ChoiceNumber = 1;
GO

-- TEST 3: Delete Choice Without Related Records
-- Use an existing Choice that has no related records.
EXEC SP_DeleteChoice
    @QuestionID = 1,
    @ChoiceNumber = 2;
GO

-- TEST 4: Verify Delete
EXEC SP_SelectChoice;
GO

-------------------------------------------------------------------------------------------------------------------------------------------

-- =============================================
-- 1. SELECT
-- =============================================

CREATE OR ALTER PROCEDURE SP_SelectIncludes
AS
BEGIN
    SET NOCOUNT ON;

    SELECT QuestionID, ExamID
    FROM Includes;
END;
GO

-- TEST
EXEC SP_SelectIncludes;
GO


-- =============================================
-- 2. INSERT
-- =============================================

CREATE OR ALTER PROCEDURE SP_InsertIncludes
    @QuestionID INT,
    @ExamID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        INSERT INTO Includes (QuestionID, ExamID)
        VALUES (@QuestionID, @ExamID);
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50050, 'Invalid Question or Exam reference.', 1;
        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 50051, 'This Question is already included in this Exam.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- TEST 1: Valid Insert
EXEC SP_InsertIncludes
    @QuestionID = 17,
    @ExamID = 1;
GO

-- TEST 2: Invalid QuestionID
EXEC SP_InsertIncludes
    @QuestionID = 99999,
    @ExamID = 1;
GO

-- TEST 3: Invalid ExamID
EXEC SP_InsertIncludes
    @QuestionID = 1,
    @ExamID = 99999;
GO

-- TEST 4: Duplicate Question in Same Exam
EXEC SP_InsertIncludes
    @QuestionID = 1,
    @ExamID = 1;
GO


-- =============================================
-- 3. DELETE
-- =============================================

CREATE OR ALTER PROCEDURE SP_DeleteIncludes
    @QuestionID INT,
    @ExamID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Includes
            WHERE QuestionID = @QuestionID
              AND ExamID = @ExamID
        )
            THROW 50052, 'Exam question not found.', 1;

        DELETE FROM Includes
        WHERE QuestionID = @QuestionID
          AND ExamID = @ExamID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50053, 'Cannot delete this record because related records exist.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- TEST 1: Record Not Found
EXEC SP_DeleteIncludes
    @QuestionID = 99999,
    @ExamID = 99999;
GO

-- TEST 2: Valid Delete
EXEC SP_DeleteIncludes
    @QuestionID = 17,
    @ExamID = 1;
GO

-- TEST 3: Verify Delete
EXEC SP_SelectIncludes;
GO
----------------------------------------------------------------------------------------------------------------------------------------

-- =============================================
-- 1. SELECT
-- =============================================

CREATE OR ALTER PROCEDURE SP_SelectTakes
AS
BEGIN
    SET NOCOUNT ON;

    SELECT StudentID, ExamID, Mark
    FROM Takes;
END;
GO

-- TEST
EXEC SP_SelectTakes;
GO


-- =============================================
-- 2. INSERT
-- =============================================

CREATE OR ALTER PROCEDURE SP_InsertTakes
    @StudentID INT,
    @ExamID INT,
    @Mark DECIMAL(5,2) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        INSERT INTO Takes (StudentID, ExamID, Mark)
        VALUES (@StudentID, @ExamID, @Mark);
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50060, 'Invalid Student or Exam reference, or Takes constraint violation.', 1;
        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 50061, 'This student already has an attempt for this exam.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- TEST 1: Valid Insert (Mark = NULL)
EXEC SP_InsertTakes
    @StudentID = 3,
    @ExamID = 2,
    @Mark = NULL;
GO

-- TEST 2: Invalid StudentID
EXEC SP_InsertTakes
    @StudentID = 99999,
    @ExamID = 1,
    @Mark = NULL;
GO

-- TEST 3: Invalid ExamID
EXEC SP_InsertTakes
    @StudentID = 1,
    @ExamID = 99999,
    @Mark = NULL;
GO

-- TEST 4: Duplicate Attempt
EXEC SP_InsertTakes
    @StudentID = 3,
    @ExamID = 2,
    @Mark = NULL;
GO


-- =============================================
-- 3. UPDATE
-- =============================================

CREATE OR ALTER PROCEDURE SP_UpdateTakes
    @StudentID INT,
    @ExamID INT,
    @Mark DECIMAL(5,2)
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Takes
            WHERE StudentID = @StudentID
              AND ExamID = @ExamID
        )
            THROW 50062, 'Exam attempt not found.', 1;

        UPDATE Takes
        SET Mark = @Mark
        WHERE StudentID = @StudentID
          AND ExamID = @ExamID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50063, 'Invalid Mark value or Takes constraint violation.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- TEST 1: Valid Update
EXEC SP_UpdateTakes
    @StudentID = 3,
    @ExamID = 2,
    @Mark = 85.50;
GO

-- TEST 2: Exam Attempt Not Found
EXEC SP_UpdateTakes
    @StudentID = 99999,
    @ExamID = 99999,
    @Mark = 85.50;
GO

-- TEST 3: Update Mark to NULL
-- This tests whether Mark allows NULL.
EXEC SP_UpdateTakes
    @StudentID = 3,
    @ExamID = 2,
    @Mark = NULL;
GO


-- =============================================
-- 4. DELETE
-- =============================================

CREATE OR ALTER PROCEDURE SP_DeleteTakes
    @StudentID INT,
    @ExamID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Takes
            WHERE StudentID = @StudentID
              AND ExamID = @ExamID
        )
            THROW 50064, 'Exam attempt not found.', 1;

        DELETE FROM Takes
        WHERE StudentID = @StudentID
          AND ExamID = @ExamID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50065, 'Cannot delete this exam attempt because related records exist.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- TEST 1: Exam Attempt Not Found
EXEC SP_DeleteTakes
    @StudentID = 99999,
    @ExamID = 99999;
GO

-- TEST 2: Valid Delete
EXEC SP_DeleteTakes
    @StudentID = 1,
    @ExamID = 1;
GO

-- TEST 3: Verify Delete
EXEC SP_SelectTakes;
GO
----------------------------------------------------------------------------------------------------------

-- =============================================
-- 1. SELECT
-- =============================================

CREATE OR ALTER PROCEDURE SP_SelectAnswers
AS
BEGIN
    SET NOCOUNT ON;

    SELECT ID, StudentID, ExamID, QuestionID,
           ChoiceNumber, IsCorrect, Mark
    FROM Answers;
END;
GO

-- TEST
EXEC SP_SelectAnswers;
GO


-- =============================================
-- 2. INSERT
-- =============================================

CREATE OR ALTER PROCEDURE SP_InsertAnswer
    @StudentID INT,
    @ExamID INT,
    @QuestionID INT,
    @ChoiceNumber INT = NULL,
    @IsCorrect BIT = NULL,
    @Mark DECIMAL(5,2) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        INSERT INTO Answers
        (
            StudentID, ExamID, QuestionID,
            ChoiceNumber, IsCorrect, Mark
        )
        VALUES
        (
            @StudentID, @ExamID, @QuestionID,
            @ChoiceNumber, @IsCorrect, @Mark
        );

        SELECT CAST(SCOPE_IDENTITY() AS INT) AS AnswerID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50070, 'Invalid reference or Answers constraint violation.', 1;
        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 50071, 'Duplicate Answer record.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- TEST 1: Valid Insert
EXEC SP_InsertAnswer
    @StudentID =2 ,
    @ExamID = 2,
    @QuestionID = 2,
    @ChoiceNumber = 2,
    @IsCorrect = 1,
    @Mark = 0;
GO

-- TEST 2: Invalid StudentID
EXEC SP_InsertAnswer
    @StudentID = 99999,
    @ExamID = 1,
    @QuestionID = 1,
    @ChoiceNumber = 1,
    @IsCorrect = 1,
    @Mark = 1;
GO

-- TEST 3: Invalid ExamID
EXEC SP_InsertAnswer
    @StudentID = 1,
    @ExamID = 99999,
    @QuestionID = 1,
    @ChoiceNumber = 1,
    @IsCorrect = 1,
    @Mark = 5;
GO

-- TEST 4: Invalid QuestionID
EXEC SP_InsertAnswer
    @StudentID = 1,
    @ExamID = 1,
    @QuestionID = 99999,
    @ChoiceNumber = 1,
    @IsCorrect = 1,
    @Mark = 5;
GO


-- =============================================
-- 3. UPDATE
-- =============================================

CREATE OR ALTER PROCEDURE SP_UpdateAnswer
    @ID INT,
    @ChoiceNumber INT = NULL,
    @IsCorrect BIT = NULL,
    @Mark DECIMAL(5,2) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Answers
            WHERE ID = @ID
        )
            THROW 50072, 'Answer not found.', 1;

        UPDATE Answers
        SET ChoiceNumber = @ChoiceNumber,
            IsCorrect = @IsCorrect,
            Mark = @Mark
        WHERE ID = @ID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50073, 'Invalid Choice reference or Answers constraint violation.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- TEST 1: Valid Update
EXEC SP_UpdateAnswer
    @ID = 2,
    @ChoiceNumber = 2,
    @IsCorrect = 0,
    @Mark = 0;
GO

-- TEST 2: Answer Not Found
EXEC SP_UpdateAnswer
    @ID = 99999,
    @ChoiceNumber = 1,
    @IsCorrect = 1,
    @Mark = 5;
GO

-- TEST 3: Update Nullable Columns
EXEC SP_UpdateAnswer
    @ID = 2,
    @ChoiceNumber = NULL,
    @IsCorrect = NULL,
    @Mark = NULL;
GO


-- =============================================
-- 4. DELETE
-- =============================================

CREATE OR ALTER PROCEDURE SP_DeleteAnswer
    @ID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Answers
            WHERE ID = @ID
        )
            THROW 50074, 'Answer not found.', 1;

        DELETE FROM Answers
        WHERE ID = @ID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50075, 'Cannot delete this Answer because related records exist.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- TEST 1: Answer Not Found
EXEC SP_DeleteAnswer
    @ID = 99999;
GO

-- TEST 2: Valid Delete
EXEC SP_DeleteAnswer
    @ID = 1;
GO

-- TEST 3: Verify Delete
EXEC SP_SelectAnswers;
GO
