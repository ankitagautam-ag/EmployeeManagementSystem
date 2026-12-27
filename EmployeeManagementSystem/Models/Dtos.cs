namespace EmployeeManagementSystem.Models
{
    public record LoginDto(string Email, string Password);
    public record CreateEmployeeDto(string FirstName, string LastName, string Email,
        string Phone, decimal Salary, DateTime HireDate, int DepartmentId, string Password);
    public record ChangePasswordDto(string CurrentPassword, string NewPassword);
    public record ResetPasswordDto(string NewPassword);
    public record LeaveRequestDto(DateOnly StartDate, DateOnly EndDate, string Reason);
    public record LeaveStatusDto(string Status);
}