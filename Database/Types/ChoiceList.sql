-- ChoiceList
IF TYPE_ID('dbo.ChoiceList') IS NULL
        EXEC('CREATE TYPE dbo.ChoiceList AS TABLE (
            ChoiceNumber INT NOT NULL PRIMARY KEY, 
            [Text] VARCHAR(300) NOT NULL, 
            IsCorrect BIT NOT NULL
    );');