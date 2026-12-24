CREATE OR ALTER VIEW vw_StudentGPA AS
SELECT  E.StudentID,
        CAST(SUM(P.Points * C.DurationHours) / NULLIF(SUM(C.DurationHours), 0)
             AS DECIMAL(3,2)) AS GPA
FROM Enrollment E
JOIN Course C ON C.CourseID = E.CourseID
CROSS APPLY (SELECT CASE WHEN E.Grade >= 90 THEN 4.0
                         WHEN E.Grade >= 85 THEN 3.7
                         WHEN E.Grade >= 80 THEN 3.3
                         WHEN E.Grade >= 75 THEN 3.0
                         WHEN E.Grade >= 70 THEN 2.7
                         WHEN E.Grade >= 65 THEN 2.3
                         WHEN E.Grade >= 60 THEN 2.0
                         WHEN E.Grade >= 50 THEN 1.0
                         ELSE 0.0 END AS Points) P
WHERE E.Grade IS NOT NULL
GROUP BY E.StudentID;