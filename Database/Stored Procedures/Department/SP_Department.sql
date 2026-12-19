----------------------------------------------------Department----------------------------------------------------

-- SELECT
DROP PROCEDURE IF EXISTS SP_SelectDepartment;
GO
CREATE OR ALTER PROCEDURE SP_SelectDepartment
AS
BEGIN
    SET NOCOUNT ON;

    SELECT DeptID, Name, Description
    FROM Department;
END;
GO

-- INSERT
DROP PROCEDURE IF EXISTS SP_InsertDepartment;
GO
CREATE OR ALTER PROCEDURE SP_InsertDepartment
    @Name VARCHAR(100),
    @Description VARCHAR(500) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        INSERT INTO Department (Name, Description)
        VALUES (@Name, @Description);

        SELECT CAST(SCOPE_IDENTITY() AS INT) AS DeptID;
    END TRY
    BEGIN CATCH
        THROW;
    END CATCH
END;
GO

-- UPDATE
DROP PROCEDURE IF EXISTS SP_UpdateDepartment;
GO
CREATE OR ALTER PROCEDURE SP_UpdateDepartment
    @DeptID INT,
    @Name VARCHAR(100),
    @Description VARCHAR(500) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Department
            WHERE DeptID = @DeptID
        )
            THROW 50103, 'Department not found.', 1;

        UPDATE Department
        SET Name = @Name,
            Description = @Description
        WHERE DeptID = @DeptID;
    END TRY
    BEGIN CATCH
        THROW;
    END CATCH
END;
GO

-- DELETE
DROP PROCEDURE IF EXISTS SP_DeleteDepartment;
GO
CREATE OR ALTER PROCEDURE SP_DeleteDepartment
    @DeptID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Department
            WHERE DeptID = @DeptID
        )
            THROW 50104, 'Department not found.', 1;

        DELETE FROM Department
        WHERE DeptID = @DeptID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50105, 'Cannot delete this Department because related records exist.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO

