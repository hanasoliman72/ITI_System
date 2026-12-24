-- AnswerList
IF TYPE_ID('dbo.AnswerList') IS NULL
    EXEC('CREATE TYPE dbo.AnswerList AS TABLE
    (
        QuestionID INT NULL,
        ChoiceNumber INT NULL
    );');