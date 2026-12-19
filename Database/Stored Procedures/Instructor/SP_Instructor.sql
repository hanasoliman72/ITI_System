----------------------------------------------------Instructor----------------------------------------------------
-- SELECT
DROP PROCEDURE IF EXISTS SP_SelectInstructor;
GO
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
DROP PROCEDURE IF EXISTS SP_InsertInstructor;
GO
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
DROP PROCEDURE IF EXISTS SP_UpdateInstructor;
GO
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
DROP PROCEDURE IF EXISTS SP_DeleteInstructor;
GO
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