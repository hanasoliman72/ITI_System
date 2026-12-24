----------------------------------------------------Student----------------------------------------------------
-- SELECT
GO
CREATE OR ALTER PROCEDURE SP_SelectStudent
AS
BEGIN
    SET NOCOUNT ON;

    SELECT S.StudentID, S.DeptID, S.BranchID,
           S.Fname, S.Lname, S.Email, S.Phone,
           S.Address, S.Faculty, S.Gender, S.BirthDate,
           S.Age, G.GPA
    FROM Student S
    LEFT JOIN vw_StudentGPA G ON G.StudentID = S.StudentID
    ORDER BY S.StudentID;
END;
GO

-- INSERT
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
            THROW 50010, 'Invalid Department or Branch combination.', 1;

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
            THROW 50010, 'Invalid Department or Branch combination.', 1;

        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 50011, 'Email already exists.', 1;

        ELSE
            THROW;

    END CATCH
END;
GO

-- UPDATE
DROP PROCEDURE IF EXISTS SP_UpdateStudent;
GO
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
DROP PROCEDURE IF EXISTS SP_DeleteStudent;
GO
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
