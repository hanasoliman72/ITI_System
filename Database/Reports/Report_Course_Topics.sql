-- 4.Report that takes course ID and returns its topics
CREATE OR ALTER PROCEDURE Report_Course_Topics @CourseID INT
WITH ENCRYPTION
AS
    SELECT TopicID,
           Name AS TopicName
    FROM Topic
    WHERE CourseID = @CourseID
    ORDER BY TopicID;