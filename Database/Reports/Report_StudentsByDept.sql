CREATE OR ALTER PROCEDURE Report_StudentsByDept
    @DeptID INT
AS
BEGIN
    SELECT 
        s.StudentID,
        s.Fname + ' ' + s.Lname AS FullName,
        s.Email,
        s.Phone,
        s.Address,
        s.Gender,
        s.BirthDate,
        b.Name AS BranchName,
        d.Name AS DeptName
    FROM Student s
    INNER JOIN Department d ON s.DeptID = d.DeptID
    INNER JOIN Branch b ON s.BranchID = b.BranchID
    WHERE s.DeptID = @DeptID;
END