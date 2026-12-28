# ITI System

An academic management and online examination system built around **SQL
Server**, **ASP.NET Core Web API**, and **React**. The platform provides
separate workspaces for ITI administrators, instructors, and students,
with database operations handled primarily through stored procedures.

## Table of Contents

-   [Overview](#overview)
-   [Features](#features)
-   [User Roles](#user-roles)
-   [Technology Stack](#technology-stack)
-   [System Architecture](#system-architecture)
-   [Database Design](#database-design)
-   [Stored Procedures and Database
    Objects](#stored-procedures-and-database-objects)
-   [Reports](#reports)
-   [Project Structure](#project-structure)
-   [Getting Started](#getting-started)
-   [Configuration](#configuration)
-   [Documentation](#documentation)
-   [Contributors](#contributors)

## Overview

ITI System supports academic administration and online examinations. It
centralizes information about branches, departments, courses,
instructors, students, questions, exams, and student results.

The browser communicates with the ASP.NET Core Web API, which interacts
with the SQL Server database. Most database operations are implemented
as stored procedures.

## Features

-   Role-based workspaces for administrators, instructors, and students.
-   Management of branches, departments, courses, instructors, students,
    teaching assignments, and enrollments.
-   Instructor question bank supporting multiple-choice (MCQ) and
    True/False questions.
-   Exam generation using questions from the selected course.
-   Online exam-taking experience with a timer, question navigation, and
    submission.
-   Automatic answer correction and grade recording.
-   Student course grades and GPA information.
-   Six reports generated through Microsoft Report Builder.

## User Roles

### Admin

The administrator manages the academic structure and user accounts:

-   Manage branches and departments.
-   Manage courses.
-   Add and manage instructors and students.
-   Assign instructors to courses.
-   Manage student course enrollments.
-   View academic and exam information.

Only the administrator creates accounts.

### Instructor

Instructors manage learning and assessment content for their assigned
courses:

-   View assigned courses and enrolled students.
-   Manage course topics.
-   Create and manage MCQ and True/False questions.
-   Generate exams.
-   Review student grades.

### Student

Students use the portal to follow their courses and complete
assessments:

-   View enrolled courses and grades.
-   View available exams.
-   Take online exams.
-   Submit answers and view results.

## Technology Stack

  -----------------------------------------------------------------------
  Layer                   Technology              Responsibility
  ----------------------- ----------------------- -----------------------
  Frontend                React 19, TypeScript,   User interface and
                          Vite, Tailwind CSS      role-based portals

  Backend                 ASP.NET Core Web API    API endpoints,
                          (.NET 9)                authorization, and
                                                  database access

  Database                Microsoft SQL Server    Relational data and
                                                  database logic

  Reports                 Microsoft Report        Report design and PDF
                          Builder                 exports
  -----------------------------------------------------------------------

## System Architecture

The application follows a three-layer architecture:

1.  **Frontend:** The React application provides the interfaces for the
    three user roles.
2.  **Backend:** The ASP.NET Core Web API handles requests,
    authorization, and communication with SQL Server.
3.  **Database:** SQL Server stores application data and implements much
    of the business logic through stored procedures, functions, and
    constraints.

## Database Design

The database is named `ITI_SYSTEM`.

It contains:

-   **15 tables**
-   **1 view**
-   **74 stored procedures**
-   **2 functions**
-   **3 table types**

### Database Tables

  -----------------------------------------------------------------------
  Table                               Purpose
  ----------------------------------- -----------------------------------
  `Branch`                            Stores branch information.

  `Department`                        Stores department information.

  `Department_Branch`                 Connects departments to the
                                      branches in which they operate.

  `Instructor`                        Stores instructor information.

  `Student`                           Stores student information.

  `Course`                            Stores course details and degree
                                      limits.

  `Topic`                             Stores topics belonging to courses.

  `Teaches`                           Assigns instructors to courses
                                      within a department and branch.

  `Enrollment`                        Records student course enrollments
                                      and course grades.

  `Question`                          Stores MCQ and True/False
                                      questions.

  `Choice`                            Stores the choices belonging to
                                      each question.

  `Exam`                              Stores exam dates, durations,
                                      totals, and course associations.

  `Includes`                          Connects questions to exams.

  `Takes`                             Records student exam attempts and
                                      scores.

  `Answers`                           Stores students' answers and
                                      awarded marks.
  -----------------------------------------------------------------------

### View

-   `vw_StudentGPA` --- Calculates each student's GPA on a 4.0 scale,
    weighted by course hours and based on graded enrollments.

### Functions

-   `fn_QuestionIsReady` --- Checks whether a question has the required
    number of choices and exactly one correct choice.
-   `fn_QuestionIsLocked` --- Checks whether a question belongs to an
    exam assigned to students.

### Table Types

-   `ChoiceList` --- Supplies choices when creating a question.
-   `AnswerList` --- Supplies a student's selected answers when
    submitting an exam.
-   `QuestionIDList` --- Supplies question IDs when creating an exam.

## Stored Procedures and Database Objects

The database uses stored procedures for its main operations.

### CRUD Procedures

Select, insert, update, and delete procedures are provided across the
database tables. The two key-only relationship tables,
`Department_Branch` and `Includes`, do not have update procedures.

The documented procedure distribution is:

  Category             Count
  ----------------- --------
  Select                  15
  Insert                  16
  Update                  13
  Delete                  15
  Exam logic               4
  Web application          5
  Reports                  6
  **Total**           **74**

### Exam Procedures

  -----------------------------------------------------------------------
  Procedure                           Purpose
  ----------------------------------- -----------------------------------
  `SP_ExamGeneration`                 Generates an exam using random
                                      questions from a course.

  `SP_ExamAnswer`                     Saves and marks submitted answers
                                      and records the attempt score.

  `SP_ExamCorrection`                 Returns the exam result and updates
                                      the student's course grade.

  `SP_RecalcExam`                     Recalculates an exam's total mark
                                      and question counts.

  `SP_InsertQuestionWithChoices`      Inserts a question and its choices
                                      in one transaction, validating the
                                      required choice structure.
  -----------------------------------------------------------------------

### Web Application Procedures

-   `SP_Web_GetData` --- Loads data available to the current user
    according to their role.
-   `SP_Web_Academics` --- Loads academic information such as questions,
    exams, results, and teachers.
-   `SP_Web_ExamInfo` --- Checks exam assignment and availability.
-   `SP_Web_ExamQuestions` --- Loads an exam's questions and choices.
-   `SP_Web_DeleteExam` --- Deletes an exam when it has no submissions.

## Reports

Six Microsoft Report Builder reports are stored as RDL files in
`Database/Reports`. Each report is backed by a stored procedure and has
a PDF export.

  --------------------------------------------------------------------------------------------
  Report                  Stored Procedure                             Description
  ----------------------- -------------------------------------------- -----------------------
  Students by Department  `Report_StudentsByDept(@DeptID)`             Student details, GPA,
                                                                       and branch for a
                                                                       department.

  Student Grades          `Report_StudentGrades(@StudentID)`           Course grades,
                                                                       percentages, and GPA
                                                                       for a student.

  Instructor Courses      `Report_Instructor_Courses(@InstructorID)`   Courses assigned to an
                                                                       instructor and student
                                                                       counts.

  Course Topics           `Report_Course_Topics(@CourseID)`            Topics belonging to a
                                                                       course.

  Exam Questions and      `Report_Exam(@examID)`                       Questions and choices
  Choices                                                              for an exam.

  Student Exam Answers    `Report_Student_Exam(@examID, @studentID)`   Student answers,
                                                                       correct answers, and
                                                                       marks for an exam
                                                                       attempt.
  --------------------------------------------------------------------------------------------

## Project Structure

The project is organized into the following main areas:

``` text
ITI_System/
│
├── API/                              # ASP.NET Core Web API (.NET 9)
├── frontend/                         # React + TypeScript + Vite
├── Database/                         # SQL Server Database
│   ├── Diagrams/                     # Database design diagrams
│   ├── Reports/                      # Microsoft Report Builder and PDF exports
│   └── ITI_SYSTEM.bak                # SQL Server database backup
└── Documentation/                    # Project documentation
```

## Getting Started

### Prerequisites

Install the following tools:

-   [SQL Server](https://www.microsoft.com/en-us/sql-server) and SQL
    Server Management Studio (SSMS).
-   [.NET 9 SDK](https://dotnet.microsoft.com/download/dotnet/9.0).
-   [Node.js and npm](https://nodejs.org/).
-   [Microsoft Report
    Builder](https://www.microsoft.com/en-us/download/details.aspx?id=53613)
    if you need to open or edit the reports.

### 1. Restore the Database

1.  Open SQL Server Management Studio.
2.  Connect to your SQL Server instance.
3.  Restore the backup file `Database/ITI_SYSTEM.bak`.
4.  Confirm that the restored database is named `ITI_SYSTEM`.

### 2. Configure the API

Configure the API with the SQL Server connection string and the
administrator account settings. See [Configuration](#configuration).

### 3. Run the Backend

Open a terminal in the `API` directory and run:

``` bash
dotnet restore
dotnet run
```

Use the HTTPS launch profile when running the API.

### 4. Run the Frontend

Open another terminal in the `frontend` directory and run:

``` bash
npm install
npm run dev
```

Vite will print the local development URL in the terminal.

## Configuration

The API requires these configuration values:

  ---------------------------------------------------------------------------
  Setting                                 Description
  --------------------------------------- -----------------------------------
  `ConnectionStrings:DefaultConnection`   Connection string for the restored
                                          `ITI_SYSTEM` database.

  `Admin:Email`                           Email address for the administrator
                                          account.

  `Admin:Password`                        Password used for the administrator
                                          account setup.
  ---------------------------------------------------------------------------

------------------------------------------------------------------------
## Documentation

- [Full Project Documentation](https://github.com/hanasoliman72/ITI_System/tree/main/Documentation/ITI-System-Documentation.pdf)
- [Database ERD](https://github.com/hanasoliman72/ITI_System/blob/main/Database/Diagrams/ITI-ERD.drawio.png)
- [Relational Schema](https://github.com/hanasoliman72/ITI_System/blob/main/Database/Diagrams/ITI-Schema.drawio.png)

## Contributors

This project was prepared by:

- [Amr Ayman](https://github.com/AmrAyman103)
- [Hana Salah](https://github.com/hanasoliman72)
- [Marvi Atef](https://github.com/mavi-atef)
- [Sofia Faik](https://github.com/Sofia-Faik)
- [Zainab Mohamed](https://github.com/Zainab-Mohammed)
