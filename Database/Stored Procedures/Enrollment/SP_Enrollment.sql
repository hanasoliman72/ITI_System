-- SELECT
CREATE OR ALTER PROCEDURE SP_SelectEnrollment
AS
BEGIN
    SET NOCOUNT ON;

    SELECT StudentID, CourseID, Grade
    FROM Enrollment;
END;
GO

-- INSERT
CREATE OR ALTER PROCEDURE SP_InsertEnrollment
    @StudentID INT,
    @CourseID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        IF NOT EXISTS (SELECT 1 FROM dbo.Student WHERE StudentID = @StudentID)
            THROW 51803, 'Student not found.', 1;

        IF NOT EXISTS (SELECT 1 FROM dbo.Course WHERE CourseID = @CourseID)
            THROW 51803, 'Course not found.', 1;
            
        IF NOT EXISTS (SELECT 1
                       FROM Student S
                       JOIN Teaches T ON T.BranchID = S.BranchID AND T.DeptID = S.DeptID
                       WHERE S.StudentID = @StudentID AND T.CourseID = @CourseID)
            THROW 51805, 'This course is not taught in the student branch and department.', 1;

        INSERT INTO Enrollment
            (StudentID, CourseID)
        VALUES
            (@StudentID, @CourseID);

    END TRY
    BEGIN CATCH

        IF ERROR_NUMBER() = 547
            THROW 51803, 'Invalid Student or Course reference.', 1;

        ELSE IF ERROR_NUMBER() IN (2601, 2627)
            THROW 51802, 'This student is already enrolled in this course.', 1;

        ELSE
            THROW;

    END CATCH
END;
GO

-- UPDATE
CREATE OR ALTER PROCEDURE SP_UpdateEnrollment
    @StudentID INT,
    @CourseID INT,
    @Grade DECIMAL(5,2)
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        IF NOT EXISTS
        (
            SELECT 1
            FROM Enrollment
            WHERE StudentID = @StudentID
              AND CourseID = @CourseID
        )
            THROW 51801, 'Enrollment not found.', 1;

        UPDATE Enrollment
        SET Grade = @Grade
        WHERE StudentID = @StudentID
          AND CourseID = @CourseID;

    END TRY
    BEGIN CATCH

        IF ERROR_NUMBER() = 547
            THROW 51803, 'Invalid Grade value.', 1;

        ELSE
            THROW;

    END CATCH
END;
GO

-- DELETE
CREATE OR ALTER PROCEDURE SP_DeleteEnrollment
    @StudentID INT,
    @CourseID INT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY

        DELETE FROM Enrollment
        WHERE StudentID = @StudentID
          AND CourseID = @CourseID;

        IF @@ROWCOUNT = 0
            THROW 50009, 'Enrollment not found.', 1;

    END TRY
    BEGIN CATCH

        IF ERROR_NUMBER() = 547
            THROW 50043, 'Cannot delete this enrollment because related records exist.', 1;

        ELSE
            THROW;

    END CATCH
END;
GO