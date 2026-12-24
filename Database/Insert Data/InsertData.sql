------------------------------------------------------------------------------------------
-- ITI_System - TEST DATA
-- Run AFTER the tables script, while connected to the ITI_SYSTEM database.
-- (No USE statement, so it also works on Azure SQL Database.
--  On a local server add:  USE ITI_SYSTEM; GO   at the top.)
-- All user passwords are the SHA-256 hash of 'Pass@123'.
------------------------------------------------------------------------------------------

------------------------------------------------------------ Branch
SET IDENTITY_INSERT Branch ON;
INSERT INTO Branch (BranchID, Name, Location, Phone) VALUES
(1, 'Smart Village', 'Smart Village, Giza',          '0233320001'),
(2, 'Assiut',        'Assiut University Road, Assiut','0882310002'),
(3, 'Alexandria',    'El Shatby, Alexandria',        '0334840003');
SET IDENTITY_INSERT Branch OFF;
GO

------------------------------------------------------------ Department
SET IDENTITY_INSERT Department ON;
INSERT INTO Department (DeptID, Name, Description) VALUES
(1, 'Software Development', 'Programming, web and application development'),
(2, 'Data Science',         'Data analysis, machine learning and AI'),
(3, 'Cyber Security',       'Network and information security'),
(4, 'Embedded Systems',     'Microcontrollers and IoT development');
SET IDENTITY_INSERT Department OFF;
GO

------------------------------------------------------------ Department_Branch  (BranchID, DeptID)
INSERT INTO Department_Branch (BranchID, DeptID) VALUES
(1,1),(1,2),(1,3),(1,4),     -- Smart Village: all 4 departments
(2,1),(2,2),                 -- Assiut: Software + Data Science
(3,1),(3,3);                 -- Alexandria: Software + Cyber Security
GO

------------------------------------------------------------ Instructor
DECLARE @pwd VARCHAR(255) = CONVERT(VARCHAR(255), HASHBYTES('SHA2_256', 'Pass@123'), 2);
SET IDENTITY_INSERT Instructor ON;
INSERT INTO Instructor (InstructorID, DeptID, BranchID, Fname, Lname, Email, HashPassword, Phone, Degree, Gender, Salary, HireDate) VALUES
(1, 1, 1, 'Ahmed',   'Hassan',  'ahmed.hassan@iti.gov.eg',   @pwd, '01011111111', 'PhD',     'Male',   18000.00, '2015-09-01'),
(2, 2, 1, 'Mona',    'Ali',     'mona.ali@iti.gov.eg',       @pwd, '01022222222', 'PhD',     'Female', 19500.00, '2016-02-15'),
(3, 3, 1, 'Omar',    'Khaled',  'omar.khaled@iti.gov.eg',    @pwd, '01033333333', 'Masters',  'Male',   16500.00, '2018-06-10'),
(4, 1, 2, 'Sara',    'Mahmoud', 'sara.mahmoud@iti.gov.eg',   @pwd, '01044444444', 'Masters',  'Female', 15000.00, '2019-01-20'),
(5, 2, 2, 'Youssef', 'Ibrahim', 'youssef.ibrahim@iti.gov.eg',@pwd, '01055555555', 'PhD',      'Male',   17500.00, '2017-11-05'),
(6, 1, 3, 'Hala',    'Nabil',   'hala.nabil@iti.gov.eg',     @pwd, '01066666666', 'Masters',  'Female', 14500.00, '2020-03-01'),
(7, 3, 3, 'Karim',   'Adel',    'karim.adel@iti.gov.eg',     @pwd, '01077777777', 'Bachelor', 'Male',   13000.00, '2021-09-12'),
(8, 4, 1, 'Nour',    'Samir',   'nour.samir@iti.gov.eg',     @pwd, '01088888888', 'Masters',  'Female', 15500.00, '2019-08-25');
SET IDENTITY_INSERT Instructor OFF;
GO

------------------------------------------------------------ Student
DECLARE @pwd VARCHAR(255) = CONVERT(VARCHAR(255), HASHBYTES('SHA2_256', 'Pass@123'), 2);
SET IDENTITY_INSERT Student ON;
INSERT INTO Student (StudentID, DeptID, BranchID, Fname, Lname, Email, HashPassword, Phone, Address, Gender, BirthDate) VALUES
(1,  1, 1, 'Mohamed', 'Ashraf', 'mohamed.ashraf@student.iti.eg', @pwd, '01201000001', 'Giza',        'Male',   '2000-04-12'),
(2,  1, 1, 'Aya',     'Mostafa','aya.mostafa@student.iti.eg',    @pwd, '01201000002', 'Cairo',       'Female', '2001-07-23'),
(3,  2, 1, 'Mahmoud', 'Tarek',  'mahmoud.tarek@student.iti.eg',  @pwd, '01201000003', 'Giza',        'Male',   '1999-12-05'),
(4,  2, 1, 'Rana',    'Fathy',  'rana.fathy@student.iti.eg',     @pwd, '01201000004', 'Cairo',       'Female', '2000-09-18'),
(5,  3, 1, 'Ali',     'Gamal',  'ali.gamal@student.iti.eg',      @pwd, '01201000005', 'Giza',        'Male',   '2000-01-30'),
(6,  1, 2, 'Salma',   'Ehab',   'salma.ehab@student.iti.eg',     @pwd, '01201000006', 'Assiut',      'Female', '2001-03-14'),
(7,  1, 2, 'Hossam',  'Reda',   'hossam.reda@student.iti.eg',    @pwd, '01201000007', 'Assiut',      'Male',   '2000-11-02'),
(8,  2, 2, 'Dina',    'Wael',   'dina.wael@student.iti.eg',      @pwd, '01201000008', 'Sohag',       'Female', '1999-06-27'),
(9,  1, 3, 'Khaled',  'Sherif', 'khaled.sherif@student.iti.eg',  @pwd, '01201000009', 'Alexandria',  'Male',   '2000-08-09'),
(10, 3, 3, 'Laila',   'Magdy',  'laila.magdy@student.iti.eg',    @pwd, '01201000010', 'Alexandria',  'Female', '2001-02-21'),
(11, 3, 3, 'Tamer',   'Yasser', 'tamer.yasser@student.iti.eg',   @pwd, '01201000011', 'Alexandria',  'Male',   '1998-10-16'),
(12, 4, 1, 'Esraa',   'Hany',   'esraa.hany@student.iti.eg',     @pwd, '01201000012', 'Giza',        'Female', '2000-05-07');
SET IDENTITY_INSERT Student OFF;
GO
INSERT INTO Student (DeptID, BranchID, Fname, Lname, Email, HashPassword, Phone, Address, Faculty, Gender, BirthDate)
VALUES (1, 1, 'Sara', 'Ali', 'sara@iti.com', '<hash>', '0100000000', 'Assiut', 'Faculty of Engineering', 'Female', '2002-05-14');
GO
------------------------------------------------------------ Course
SET IDENTITY_INSERT Course ON;
INSERT INTO Course (CourseID, Name, Description, DurationHours, MaxDegree, MinDegree) VALUES
(1, 'SQL Server',          'Database design and T-SQL programming',   40, 100, 50),
(2, 'Python Programming',  'Python fundamentals and problem solving', 50, 100, 50),
(3, 'C# and OOP',          'Object-oriented programming with C#',     60, 100, 50),
(4, 'Web Development',     'HTML, CSS and JavaScript',                45, 100, 50),
(5, 'Network Security',    'Firewalls, cryptography and attacks',     40, 100, 50),
(6, 'Machine Learning',    'Supervised and unsupervised learning',    55, 100, 60);
SET IDENTITY_INSERT Course OFF;
GO

------------------------------------------------------------ Topic
SET IDENTITY_INSERT Topic ON;
INSERT INTO Topic (TopicID, Name, CourseID) VALUES
(1,  'SELECT Basics',            1), (2,  'Joins',                  1),
(3,  'Aggregate Functions',      1), (4,  'Constraints',            1),
(5,  'Variables and Data Types', 2), (6,  'Control Flow',           2),
(7,  'Functions',                2), (8,  'Collections',            2),
(9,  'OOP Basics',               3), (10, 'Inheritance',            3),
(11, 'HTML and CSS',             4), (12, 'JavaScript DOM',         4),
(13, 'Firewalls',                5), (14, 'Cryptography',           5),
(15, 'Regression',               6), (16, 'Classification',         6);
SET IDENTITY_INSERT Topic OFF;
GO

------------------------------------------------------------ Teaches  (CourseID, BranchID, DeptID, InstructorID)
-- Includes cross-teaching: instructor 2 (home: Smart Village) teaches ML at Assiut,
-- instructor 4 (home: Assiut) teaches C# at Smart Village.
INSERT INTO Teaches (CourseID, BranchID, DeptID, InstructorID) VALUES
(1, 1, 1, 1), (1, 2, 1, 4), (1, 3, 1, 6),
(2, 1, 2, 2), (2, 2, 2, 5),
(3, 1, 1, 4),
(4, 2, 1, 4), (4, 3, 1, 6),
(5, 1, 3, 3), (5, 3, 3, 7),
(6, 1, 2, 2), (6, 2, 2, 2);
GO

------------------------------------------------------------ Enrollment
INSERT INTO Enrollment (StudentID, CourseID, Grade) VALUES
(1, 1, 85),  (1, 3, 78),  (1, 4, NULL),
(2, 1, 70),  (2, 4, 88),
(3, 1, 92),  (3, 2, 81),  (3, 6, 76),
(4, 2, 67),  (4, 6, NULL),
(5, 1, 59),  (5, 5, 64),
(6, 1, 73),  (6, 4, 90),
(7, 1, 55),  (7, 3, NULL),
(8, 2, 83),  (8, 6, 79),
(9, 1, 95),  (9, 4, 87),
(10, 5, 72), (10, 1, 68),
(11, 5, NULL),
(12, 1, 61);
GO

------------------------------------------------------------ Question
-- Course 1 (SQL): Q1-Q6 MCQ (2 marks), Q7-Q10 TF (1 mark)
-- Course 2 (Python): Q11-Q14 MCQ (2 marks), Q15-Q16 TF (1 mark)
SET IDENTITY_INSERT Question ON;
INSERT INTO Question (QuestionID, Text, Mark, Type, CourseID) VALUES
(1,  'Which SQL statement is used to retrieve data from a table?',                        2, 'MCQ', 1),
(2,  'Which clause is used to filter rows?',                                             2, 'MCQ', 1),
(3,  'Which constraint uniquely identifies each row in a table?',                        2, 'MCQ', 1),
(4,  'Which JOIN returns only the matching rows from both tables?',                      2, 'MCQ', 1),
(5,  'Which aggregate function returns the number of rows?',                             2, 'MCQ', 1),
(6,  'Which command removes all rows from a table without logging each row deletion?',   2, 'MCQ', 1),
(7,  'A table can have more than one PRIMARY KEY constraint.',                           1, 'TF',  1),
(8,  'The WHERE clause is applied before GROUP BY.',                                     1, 'TF',  1),
(9,  'NULL is equal to an empty string in SQL Server.',                                  1, 'TF',  1),
(10, 'A FOREIGN KEY can reference a UNIQUE constraint.',                                  1, 'TF',  1),
(11, 'Which keyword is used to define a function in Python?',                             2, 'MCQ', 2),
(12, 'Which of the following data types is immutable in Python?',                        2, 'MCQ', 2),
(13, 'What does len([1, 2, 3]) return?',                                                 2, 'MCQ', 2),
(14, 'Which symbol starts a single-line comment in Python?',                             2, 'MCQ', 2),
(15, 'Python uses curly braces to define code blocks.',                                  1, 'TF',  2),
(16, 'Lists in Python are mutable.',                                                     1, 'TF',  2);
SET IDENTITY_INSERT Question OFF;
GO

------------------------------------------------------------ Choice  (QuestionID, ChoiceNumber, Text, IsCorrect)
INSERT INTO Choice (QuestionID, ChoiceNumber, Text, IsCorrect) VALUES
-- Q1
(1,1,'INSERT',0),(1,2,'SELECT',1),(1,3,'UPDATE',0),(1,4,'CREATE',0),
-- Q2
(2,1,'GROUP BY',0),(2,2,'ORDER BY',0),(2,3,'WHERE',1),(2,4,'HAVING',0),
-- Q3
(3,1,'FOREIGN KEY',0),(3,2,'PRIMARY KEY',1),(3,3,'CHECK',0),(3,4,'DEFAULT',0),
-- Q4
(4,1,'LEFT JOIN',0),(4,2,'RIGHT JOIN',0),(4,3,'FULL JOIN',0),(4,4,'INNER JOIN',1),
-- Q5
(5,1,'SUM',0),(5,2,'COUNT',1),(5,3,'AVG',0),(5,4,'MAX',0),
-- Q6
(6,1,'DELETE',0),(6,2,'DROP',0),(6,3,'TRUNCATE',1),(6,4,'REMOVE',0),
-- Q7-Q10 (True / False)
(7,1,'True',0),(7,2,'False',1),
(8,1,'True',1),(8,2,'False',0),
(9,1,'True',0),(9,2,'False',1),
(10,1,'True',1),(10,2,'False',0),
-- Q11
(11,1,'func',0),(11,2,'def',1),(11,3,'function',0),(11,4,'lambda',0),
-- Q12
(12,1,'list',0),(12,2,'dict',0),(12,3,'tuple',1),(12,4,'set',0),
-- Q13
(13,1,'2',0),(13,2,'3',1),(13,3,'4',0),(13,4,'Error',0),
-- Q14
(14,1,'//',0),(14,2,'#',1),(14,3,'--',0),(14,4,'/*',0),
-- Q15-Q16 (True / False)
(15,1,'True',0),(15,2,'False',1),
(16,1,'True',1),(16,2,'False',0);
GO

------------------------------------------------------------ Exam
SET IDENTITY_INSERT Exam ON;
INSERT INTO Exam (ExamID, ExamDate, Duration, TotalMark, NumOfMCQ, NumOfTF, CourseID) VALUES
(1, '2026-11-10 10:00', 30, 10, 4, 2, 1),   -- SQL Server - Exam A
(2, '2026-12-01 11:00', 30, 10, 4, 2, 1),   -- SQL Server - Exam B
(3, '2026-11-20 09:00', 30, 10, 4, 2, 2);   -- Python
SET IDENTITY_INSERT Exam OFF;
GO

------------------------------------------------------------ Includes  (QuestionID, ExamID)
INSERT INTO Includes (QuestionID, ExamID) VALUES
(1,1),(2,1),(3,1),(4,1),(7,1),(8,1),
(3,2),(4,2),(5,2),(6,2),(9,2),(10,2),
(11,3),(12,3),(13,3),(14,3),(15,3),(16,3);
GO

------------------------------------------------------------ Takes  (marks are calculated below from Answers)
INSERT INTO Takes (StudentID, ExamID, Mark) VALUES
(1,1,0),(2,1,0),(3,1,0),(5,1,0),(6,1,0),
(1,2,0),(2,2,0),(7,2,0),(9,2,0),
(3,3,0),(4,3,0),(8,3,0);
GO

------------------------------------------------------------ Answers
-- For every (student, exam, question) a choice is picked deterministically:
-- roughly 70% of answers are correct, the rest are wrong.
INSERT INTO Answers (StudentID, ExamID, QuestionID, ChoiceNumber, IsCorrect, Mark)
SELECT t.StudentID, t.ExamID, i.QuestionID, c.ChoiceNumber, c.IsCorrect,
       CASE WHEN c.IsCorrect = 1 THEN q.Mark ELSE 0 END
FROM Takes t
JOIN Includes i ON i.ExamID = t.ExamID
JOIN Question q ON q.QuestionID = i.QuestionID
CROSS APPLY (
    SELECT TOP 1 ch.ChoiceNumber, ch.IsCorrect
    FROM Choice ch
    WHERE ch.QuestionID = i.QuestionID
    ORDER BY
        CASE WHEN ABS(CHECKSUM(t.StudentID, t.ExamID, i.QuestionID)) % 100 < 70
             THEN CAST(ch.IsCorrect AS INT)
             ELSE 1 - CAST(ch.IsCorrect AS INT) END DESC,
        ABS(CHECKSUM(t.StudentID, t.ExamID, i.QuestionID, ch.ChoiceNumber))
) c;
GO

-- Exam result = sum of the marks of the student's answers
UPDATE Takes
SET Mark = (SELECT ISNULL(SUM(a.Mark), 0)
            FROM Answers a
            WHERE a.StudentID = Takes.StudentID AND a.ExamID = Takes.ExamID);
GO

------------------------------------------------------------ QUICK CHECK
SELECT 'Branch' AS TableName, COUNT(*) AS Rows FROM Branch
UNION ALL SELECT 'Department',        COUNT(*) FROM Department
UNION ALL SELECT 'Department_Branch', COUNT(*) FROM Department_Branch
UNION ALL SELECT 'Instructor',        COUNT(*) FROM Instructor
UNION ALL SELECT 'Student',           COUNT(*) FROM Student
UNION ALL SELECT 'Course',            COUNT(*) FROM Course
UNION ALL SELECT 'Topic',             COUNT(*) FROM Topic
UNION ALL SELECT 'Teaches',           COUNT(*) FROM Teaches
UNION ALL SELECT 'Enrollment',        COUNT(*) FROM Enrollment
UNION ALL SELECT 'Question',          COUNT(*) FROM Question
UNION ALL SELECT 'Choice',            COUNT(*) FROM Choice
UNION ALL SELECT 'Exam',              COUNT(*) FROM Exam
UNION ALL SELECT 'Includes',          COUNT(*) FROM Includes
UNION ALL SELECT 'Takes',             COUNT(*) FROM Takes
UNION ALL SELECT 'Answers',           COUNT(*) FROM Answers;

SELECT s.Fname + ' ' + s.Lname AS Student, e.ExamID, c.Name AS Course, t.Mark, e.TotalMark
FROM Takes t
JOIN Student s ON s.StudentID = t.StudentID
JOIN Exam e    ON e.ExamID    = t.ExamID
JOIN Course c  ON c.CourseID  = e.CourseID
ORDER BY e.ExamID, s.StudentID;
GO