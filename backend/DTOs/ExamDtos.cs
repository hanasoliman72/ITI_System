namespace ITI_SYSTEM.DTOs;

public record ExamGenerateDto(string Course, int NumOfTF, int NumOfMCQ, DateTime ExamDate, int Duration, List<int>? StudentIds = null);
public record AnswerDto(int QuestionID, int? ChoiceNumber);
public record SubmitExamDto(List<AnswerDto> Answers);

public class ExamResultDto
{
	public string StudentName { get; set; } = "";
	public int ExamID { get; set; }
	public decimal? StudentScore { get; set; }
	public decimal? TotalMark { get; set; }
	public decimal? Percentage { get; set; }
}