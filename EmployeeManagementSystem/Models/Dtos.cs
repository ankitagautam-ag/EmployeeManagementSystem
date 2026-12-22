namespace EmployeeManagementSystem.Models
{
    public record RegisterDto(string FirstName, string LastName, string Email,
        string Phone, string Password, int DepartmentId);
    public record LoginDto(string Email, string Password);
    public record LeaveRequestDto(DateOnly StartDate, DateOnly EndDate, string Reason);
    public record LeaveStatusDto(string Status);
}