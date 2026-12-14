using EmployeeManagementSystem.Models;
using System.ComponentModel.DataAnnotations.Schema;

namespace EmployeeManagementSystem.Models
{
    public class Employee
    {
        public int Id { get; set; }              // Primary key — EF Core auto-detects "Id" as PK
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        [Column(TypeName = "decimal(18,2)")]
        public decimal Salary { get; set; }
        public DateTime HireDate { get; set; }

        public int DepartmentId { get; set; }     // Foreign key
        public Department? Department { get; set; } // Navigation property — lets you write employee.Department.Name
    }
}