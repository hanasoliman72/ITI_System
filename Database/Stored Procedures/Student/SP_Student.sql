-- SELECT
CREATE OR ALTER PROCEDURE SP_SelectStudent
    @StudentID INT = NULL,
    @DeptID INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT S.StudentID, S.DeptID, S.BranchID,
           S.Fname, S.Lname, S.Email, S.Phone,
           S.Address, S.Faculty, S.Gender, S.BirthDate,
           S.Age, G.GPA
    FROM Student S
    LEFT JOIN dbo.vw_StudentGPA G ON G.StudentID = S.StudentID
    WHERE (@StudentID IS NULL OR S.StudentID = @StudentID)
      AND (@DeptID    IS NULL OR S.DeptID    = @DeptID)
    ORDER BY S.StudentID;
END;
GO

-- INSERT
CREATE OR ALTER PROCEDURE SP_InsertStudent
    @DeptID INT,
    @BranchID INT,
    @Fname VARCHAR(50),
    @Lname VARCHAR(50),
    @Email VARCHAR(100),
    @HashPassword VARCHAR(255),
    @Phone VARCHAR(20) = NULL,
    @Address VARCHAR(200) = NULL,
    @Faculty VARCHAR(100) = NULL,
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
            THROW 51403, 'Invalid Department or Branch combination.', 1;

        INSERT INTO Student
        (
            DeptID, BranchID, Fname, Lname,
            Email, HashPassword, Phone,
            Address, Faculty, Gender, BirthDate
        )
        VALUES
        (
            @DeptID, @BranchID, @Fname, @Lname,
            @Email, @HashPassword, @Phone,
            @Address, @Faculty, @Gender, @BirthDate
        );

        SELECT CAST(SCOPE_IDENTITY() AS INT) AS StudentID;

    END TRY
    BEGIN CATCH

        IF ERROR_NUMBER() = 547
            THROW 51403, 'Invalid Department or Branch combination or invalid data (gender, birth date).', 1;

        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 51402, 'Email already exists.', 1;

        ELSE
            THROW;

    END CATCH
END;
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
    @Faculty VARCHAR(100) = NULL,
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
            THROW 51401, 'Student not found.', 1;

        IF NOT EXISTS
        (
            SELECT 1
            FROM Department_Branch
            WHERE DeptID = @DeptID
              AND BranchID = @BranchID
        )
            THROW 51403, 'Invalid Department or Branch combination.', 1;

        UPDATE Student
        SET DeptID = @DeptID,
            BranchID = @BranchID,
            Fname = @Fname,
            Lname = @Lname,
            Email = @Email,
            Phone = @Phone,
            Address = @Address,
            Faculty = @Faculty,
            Gender = @Gender,
            BirthDate = @BirthDate
        WHERE StudentID = @StudentID;

    END TRY
    BEGIN CATCH

        IF ERROR_NUMBER() = 547
            THROW 51403, 'Invalid Department or Branch combination.', 1;

        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 51402, 'Email already exists.', 1;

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
            THROW 51401, 'Student not found.', 1;

        DELETE FROM Student
        WHERE StudentID = @StudentID;

    END TRY
    BEGIN CATCH

        IF ERROR_NUMBER() = 547
            THROW 51404, 'Cannot delete this student because related records exist.', 1;

        ELSE
            THROW;

    END CATCH
END;
GO
