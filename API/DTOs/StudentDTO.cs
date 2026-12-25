namespace Test_ITI.DTOs
{
	public class StudentDTO
	{
		public int StudentID { get; set; }
		public int DeptID { get; set; }
		public int BranchID { get; set; }
		public string Fname { get; set; }
		public string Lname { get; set; }
		public string Email { get; set; }
		public string Phone { get; set; }
		public string Address { get; set; }
		public string? Faculty { get; set; }
		public string Gender { get; set; }
		public DateTime BirthDate { get; set; }
		public int Age { get; set; }
		public decimal? GPA { get; set; }
	}
}