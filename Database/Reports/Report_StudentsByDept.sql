CREATE OR ALTER PROCEDURE Report_StudentsByDept
    @DeptID INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 
        s.StudentID,
        s.Fname + ' ' + s.Lname AS FullName,
        s.Email,
        s.Phone,
        s.Address,
        s.Gender,
        s.BirthDate,
        s.Age,
        S.Faculty,
        g.GPA,
        b.Name AS BranchName,
        d.Name AS DeptName
    FROM Student s
    INNER JOIN Department d ON s.DeptID = d.DeptID
    INNER JOIN Branch b ON s.BranchID = b.BranchID
    LEFT JOIN vw_StudentGPA g ON g.StudentID = s.StudentID
    WHERE s.DeptID = @DeptID
    ORDER BY s.StudentID;
END