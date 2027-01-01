namespace ITI_SYSTEM.DTOs;

public record ChoiceDto(int ChoiceNumber, string Text, bool IsCorrect);
public record QuestionCreateDto(string Text, decimal Mark, string Type, int CourseID, List<ChoiceDto> Choices);
