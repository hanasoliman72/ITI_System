-- SELECT
CREATE OR ALTER PROCEDURE SP_SelectTeaches
AS
BEGIN
    SET NOCOUNT ON;

    SELECT CourseID, BranchID, DeptID, InstructorID
    FROM Teaches;
END;
GO

-- INSERT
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

-- UPDATE
CREATE OR ALTER PROCEDURE SP_UpdateTeaches
    @CourseID INT,
    @BranchID INT,
    @DeptID INT,
    @InstructorID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Teaches
            WHERE CourseID = @CourseID
              AND BranchID = @BranchID
              AND DeptID = @DeptID
        )
            THROW 50007, 'Teaching assignment not found.', 1;

        UPDATE Teaches
        SET InstructorID = @InstructorID
        WHERE CourseID = @CourseID
          AND BranchID = @BranchID
          AND DeptID = @DeptID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50033, 'Invalid Instructor reference.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

-- DELETE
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