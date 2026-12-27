using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EmployeeManagementSystem.Data;
using EmployeeManagementSystem.Models;

namespace EmployeeManagementSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class EmployeesController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly PasswordHasher<User> _hasher = new();

        public EmployeesController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Employee>>> GetEmployees()
        {
            return await _context.Employees.Include(e => e.Department).ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Employee>> GetEmployee(int id)
        {
            var employee = await _context.Employees.Include(e => e.Department)
                                                     .FirstOrDefaultAsync(e => e.Id == id);
            if (employee == null) return NotFound();
            return employee;
        }

        // Creates the employee AND their login (email + password set by the Admin)
        [HttpPost]
        public async Task<ActionResult<Employee>> CreateEmployee(CreateEmployeeDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.FirstName) || string.IsNullOrWhiteSpace(dto.LastName)
                || string.IsNullOrWhiteSpace(dto.Email))
                return BadRequest("Name and email are required.");
            if (string.IsNullOrEmpty(dto.Password) || dto.Password.Length < 6)
                return BadRequest("Password must be at least 6 characters.");

            var email = dto.Email.Trim().ToLower();
            if (await _context.Users.AnyAsync(u => u.Email == email))
                return BadRequest("This email is already used by another login.");
            if (!await _context.Departments.AnyAsync(d => d.Id == dto.DepartmentId))
                return BadRequest("Department not found.");

            var employee = new Employee
            {
                FirstName = dto.FirstName.Trim(),
                LastName = dto.LastName.Trim(),
                Email = email,
                Phone = dto.Phone ?? "",
                Salary = dto.Salary,
                HireDate = dto.HireDate,
                DepartmentId = dto.DepartmentId
            };

            var user = new User { Email = email, Role = "Employee", Employee = employee };
            user.PasswordHash = _hasher.HashPassword(user, dto.Password);

            _context.Users.Add(user);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetEmployee), new { id = employee.Id }, employee);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateEmployee(int id, Employee employee)
        {
            if (id != employee.Id) return BadRequest();
            if (!await _context.Employees.AnyAsync(e => e.Id == id)) return NotFound();

            employee.Email = employee.Email.Trim().ToLower();

            // Keep the login email in sync with the employee email
            var user = await _context.Users.FirstOrDefaultAsync(u => u.EmployeeId == id);
            if (user != null && user.Email != employee.Email)
            {
                if (await _context.Users.AnyAsync(u => u.Email == employee.Email && u.Id != user.Id))
                    return BadRequest("This email is already used by another login.");
                user.Email = employee.Email;
            }

            _context.Entry(employee).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        // Admin sets a new password for an employee (creates the login if missing)
        [HttpPut("{id}/reset-password")]
        public async Task<IActionResult> ResetPassword(int id, ResetPasswordDto dto)
        {
            if (string.IsNullOrEmpty(dto.NewPassword) || dto.NewPassword.Length < 6)
                return BadRequest("Password must be at least 6 characters.");

            var employee = await _context.Employees.FindAsync(id);
            if (employee == null) return NotFound();

            var user = await _context.Users.FirstOrDefaultAsync(u => u.EmployeeId == id);
            if (user == null)
            {
                var email = employee.Email.Trim().ToLower();
                if (await _context.Users.AnyAsync(u => u.Email == email))
                    return BadRequest("This email is already used by another login.");
                user = new User { Email = email, Role = "Employee", EmployeeId = id };
                _context.Users.Add(user);
            }

            user.PasswordHash = _hasher.HashPassword(user, dto.NewPassword);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteEmployee(int id)
        {
            var employee = await _context.Employees.FindAsync(id);
            if (employee == null) return NotFound();
            _context.Employees.Remove(employee);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}