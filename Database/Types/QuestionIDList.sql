-- QuestionIDList
IF TYPE_ID('dbo.QuestionIDList') IS NULL
    EXEC('CREATE TYPE dbo.QuestionIDList AS TABLE
    (
        QuestionID INT PRIMARY KEY
    );');
GO