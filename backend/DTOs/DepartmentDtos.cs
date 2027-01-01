namespace ITI_SYSTEM.DTOs;

public record DepartmentDto(string Name, string? Description);
public record DeptBranchDto(int BranchID, int DeptID);
