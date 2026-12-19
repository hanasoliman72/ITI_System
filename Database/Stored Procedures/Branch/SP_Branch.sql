----------------------------------------------------Branch----------------------------------------------------
-- SELECT
DROP PROCEDURE IF EXISTS SP_SelectBranch;
GO
CREATE OR ALTER PROCEDURE SP_SelectBranch
AS
BEGIN
    SET NOCOUNT ON;

    SELECT BranchID, Name, Location, Phone
    FROM Branch;
END;
GO

-- INSERT
DROP PROCEDURE IF EXISTS SP_InsertBranch;
GO
CREATE OR ALTER PROCEDURE SP_InsertBranch
    @Name VARCHAR(100),
    @Location VARCHAR(200) = NULL,
    @Phone VARCHAR(20) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        INSERT INTO Branch (Name, Location, Phone)
        VALUES (@Name, @Location, @Phone);

        SELECT CAST(SCOPE_IDENTITY() AS INT) AS BranchID;
    END TRY
    BEGIN CATCH
        THROW;
    END CATCH
END;
GO

-- UPDATE
DROP PROCEDURE IF EXISTS SP_UpdateBranch;
GO
CREATE OR ALTER PROCEDURE SP_UpdateBranch
    @BranchID INT,
    @Name VARCHAR(100),
    @Location VARCHAR(200) = NULL,
    @Phone VARCHAR(20) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Branch
            WHERE BranchID = @BranchID
        )
            THROW 50100, 'Branch not found.', 1;

        UPDATE Branch
        SET Name = @Name,
            Location = @Location,
            Phone = @Phone
        WHERE BranchID = @BranchID;
    END TRY
    BEGIN CATCH
        THROW;
    END CATCH
END;
GO

-- DELETE
DROP PROCEDURE IF EXISTS SP_DeleteBranch;
GO
CREATE OR ALTER PROCEDURE SP_DeleteBranch
    @BranchID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        IF NOT EXISTS (
            SELECT 1
            FROM Branch
            WHERE BranchID = @BranchID
        )
            THROW 50101, 'Branch not found.', 1;

        DELETE FROM Branch
        WHERE BranchID = @BranchID;
    END TRY
    BEGIN CATCH
        IF ERROR_NUMBER() = 547
            THROW 50102, 'Cannot delete this Branch because related records exist.', 1;
        ELSE
            THROW;
    END CATCH
END;
GO