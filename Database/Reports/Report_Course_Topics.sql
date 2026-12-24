-- 4.Report that takes course ID and returns its topics
CREATE OR ALTER PROCEDURE Report_Course_Topics @CourseID INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT T.TopicID,
           T.Name AS TopicName,
           C.CourseID,
           C.Name AS CourseName
    FROM Topic T
    JOIN Course C ON C.CourseID = T.CourseID
    WHERE T.CourseID = @CourseID
    ORDER BY T.TopicID
END;