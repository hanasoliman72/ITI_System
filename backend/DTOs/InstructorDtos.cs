namespace ITI_SYSTEM.DTOs;

public record InstructorCreateDto(int DeptID, int BranchID, string Fname, string Lname, string Email, string Password,
    string? Phone, string? Degree, string Gender, decimal Salary, DateTime? HireDate);

public record InstructorUpdateDto(int DeptID, int BranchID, string Fname, string Lname, string Email,
    string? Phone, string? Degree, string Gender, decimal Salary, DateTime? HireDate);

public class InstructorDto
{
    public int InstructorID { get; set; }
    public int DeptID { get; set; }
    public int BranchID { get; set; }
    public string Fname { get; set; } = "";
    public string Lname { get; set; } = "";
    public string Email { get; set; } = "";
    public string? Phone { get; set; }
    public string? Degree { get; set; }
    public string Gender { get; set; } = "";
    public decimal Salary { get; set; }
    public DateTime? HireDate { get; set; }
}
