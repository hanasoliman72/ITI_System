namespace ITI_SYSTEM.DTOs;

public record StudentCreateDto(int DeptID, int BranchID, string Fname, string Lname, string Email, string Password,
    string? Phone, string? Address, string? Faculty, string Gender, DateTime? BirthDate);

public record StudentUpdateDto(int DeptID, int BranchID, string Fname, string Lname, string Email,
    string? Phone, string? Address, string? Faculty, string Gender, DateTime? BirthDate);

public class StudentDTO
{
    public int StudentID { get; set; }
    public int DeptID { get; set; }
    public int BranchID { get; set; }
    public string Fname { get; set; } = "";
    public string Lname { get; set; } = "";
    public string Email { get; set; } = "";
    public string? Phone { get; set; }
    public string? Address { get; set; }
    public string? Faculty { get; set; }
    public string Gender { get; set; } = "";
    public DateTime? BirthDate { get; set; }
    public int? Age { get; set; }
    public decimal? GPA { get; set; }
}
