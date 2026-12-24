-- SELECT
CREATE OR ALTER PROCEDURE SP_SelectInstructor
    @InstructorID INT = NULL,
    @DeptID INT = NULL,
    @BranchID INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT InstructorID, DeptID, BranchID,
           Fname, Lname, Email, Phone,
           Degree, Gender, Salary, HireDate
    FROM Instructor
    WHERE (@InstructorID IS NULL OR InstructorID = @InstructorID)
      AND (@DeptID       IS NULL OR DeptID       = @DeptID)
      AND (@BranchID     IS NULL OR BranchID     = @BranchID)
    ORDER BY InstructorID;
END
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
            (DeptID, BranchID, Fname, Lname, Email, HashPassword, Phone, Degree, Gender, Salary, HireDate)
        VALUES
            (@DeptID, @BranchID, @Fname, @Lname, @Email, @HashPassword, @Phone, @Degree, @Gender, @Salary, @HireDate);

        SELECT CAST(SCOPE_IDENTITY() AS INT) AS InstructorID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() IN (2601, 2627) THROW 51302, 'Email already exists.', 1;
        IF ERROR_NUMBER() = 547 THROW 51303, 'Invalid Department/Branch combination or invalid data (gender, salary, hire date).', 1;
        THROW;
    END CATCH
END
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
        SET DeptID = @DeptID, BranchID = @BranchID,
            Fname = @Fname, Lname = @Lname, Email = @Email,
            Phone = @Phone, Degree = @Degree, Gender = @Gender,
            Salary = @Salary, HireDate = @HireDate
        WHERE InstructorID = @InstructorID;

        IF @@ROWCOUNT = 0
            THROW 51301, 'Instructor not found.', 1;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() IN (2601, 2627) THROW 51302, 'Email already exists.', 1;
        IF ERROR_NUMBER() = 547 THROW 51303, 'Invalid Department/Branch combination or invalid data (gender, salary, hire date).', 1;
        THROW;
    END CATCH
END
GO

-- DELETE
CREATE OR ALTER PROCEDURE SP_DeleteInstructor
    @InstructorID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        DELETE FROM Instructor WHERE InstructorID = @InstructorID;

        IF @@ROWCOUNT = 0
            THROW 51301, 'Instructor not found.', 1;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547 THROW 51304, 'Cannot delete this instructor because he/she is assigned to courses.', 1;
        THROW;
    END CATCH
END
GO