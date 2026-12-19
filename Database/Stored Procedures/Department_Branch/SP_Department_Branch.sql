----------------------------------------------------Department_Branch----------------------------------------------------
-- SELECT
DROP PROCEDURE IF EXISTS SP_SelectDepartment_Branch;
GO
CREATE OR ALTER PROCEDURE SP_SelectDepartment_Branch
AS
BEGIN
    SET NOCOUNT ON;

    SELECT BranchID, DeptID
    FROM Department_Branch;
END;
GO

-- INSERT
DROP PROCEDURE IF EXISTS SP_InsertDepartment_Branch;
GO
CREATE OR ALTER PROCEDURE SP_InsertDepartment_Branch
    @BranchID INT,
    @DeptID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        INSERT INTO Department_Branch (BranchID, DeptID)
        VALUES (@BranchID, @DeptID);
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50110, 'Invalid Branch or Department reference.', 1;

        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 50111, 'This Department is already assigned to this Branch.', 1;

        ELSE
            THROW;
    END CATCH
END;
GO

-- DELETE
DROP PROCEDURE IF EXISTS SP_DeleteDepartment_Branch;
GO
CREATE OR ALTER PROCEDURE SP_DeleteDepartment_Branch
    @BranchID INT,
    @DeptID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Department_Branch
            WHERE BranchID = @BranchID
              AND DeptID = @DeptID
        )
            THROW 50112, 'Department-Branch assignment not found.', 1;

        DELETE FROM Department_Branch
        WHERE BranchID = @BranchID
          AND DeptID = @DeptID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50113, 'Cannot delete this assignment because related records exist.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO