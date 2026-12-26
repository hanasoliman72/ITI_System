# ITI Examination System
 
An online examination system for the **Information Technology Institute (ITI)**: staff manage branches, departments, courses, instructors and students; instructors build question banks and exams; students take exams online and see their results. Everything is stored in a **SQL Server** database and accessed **only through stored procedures**.
 
- **Database:** SQL Server (`ITI_SYSTEM`) – 15 tables, a GPA view, stored procedures for every table, the exam procedures and six reports
- **API:** ASP.NET Core Web API (EF Core, JWT authentication, BCrypt password hashing)
- **Frontend:** Vite + TypeScript web application (designed in Figma)
 
---

**Admin (ITI staff)**
- Manage branches, departments, and which departments run in which branch
- Manage courses
- Manage instructors and students (there is no public registration: the admin creates every account)
- Assign an instructor to a course in a branch and department
- Enroll students in courses
- Run the six reports
 
**Instructor**
- Build a question bank per course: MCQ (4 choices) and True/False (2 choices), exactly one correct choice each
- Create exams from the question bank
- See exam results and reports for the courses taught
 
**Student**
- Log in, see profile, course grades (%) and GPA
- Take exams online (one answer per question) and see the result after correction
 
Each role has its own login page.
 
---

### Design decisions
 
- A department can run in several branches (`Department_Branch`). Every instructor and student belongs to one **(branch, department) pair**, enforced by a composite foreign key.
- `Teaches (CourseID, BranchID, DeptID)` holds **one instructor per course in each branch and department**. This is what the "students per course of an instructor" report uses.
- `Choice` is a weak entity with the key `(QuestionID, ChoiceNumber)`.
- `Takes` is an exam attempt for a student. `Answers` stores one answer per question of that attempt, and its foreign keys guarantee that the question belongs to the exam and the choice belongs to the question.

