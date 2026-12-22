using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using EmployeeManagementSystem.Data;
using EmployeeManagementSystem.Models;

namespace EmployeeManagementSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController(AppDbContext context, IConfiguration config) : ControllerBase
    {
        private readonly PasswordHasher<User> _hasher = new();

        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.FirstName) || string.IsNullOrWhiteSpace(dto.LastName)
                || string.IsNullOrWhiteSpace(dto.Email))
                return BadRequest("Name and email are required.");
            if (dto.Password is null || dto.Password.Length < 6)
                return BadRequest("Password must be at least 6 characters.");

            var email = dto.Email.Trim().ToLower();
            if (await context.Users.AnyAsync(u => u.Email == email))
                return BadRequest("Email is already registered.");
            if (!await context.Departments.AnyAsync(d => d.Id == dto.DepartmentId))
                return BadRequest("Department not found.");

            var employee = new Employee
            {
                FirstName = dto.FirstName.Trim(),
                LastName = dto.LastName.Trim(),
                Email = email,
                Phone = dto.Phone ?? "",
                Salary = 0,
                HireDate = DateTime.Today,
                DepartmentId = dto.DepartmentId
            };

            var user = new User
            {
                Email = email,
                Role ="Employee",
                Employee = employee
            };
            user.PasswordHash = _hasher.HashPassword(user, dto.Password);

            context.Users.Add(user);
            await context.SaveChangesAsync();
            return Ok(new { message = "Registered successfully." });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto dto)
        {
            var email = (dto.Email ?? "").Trim().ToLower();
            var user = await context.Users.Include(u => u.Employee)
                                          .FirstOrDefaultAsync(u => u.Email == email);

            if (user == null ||
                _hasher.VerifyHashedPassword(user, user.PasswordHash, dto.Password ?? "")
                    == PasswordVerificationResult.Failed)
                return Unauthorized("Invalid email or password.");

            var jwt = config.GetSection("Jwt");
            var descriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(
                [
                    new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                    new Claim(ClaimTypes.Email, user.Email),
                    new Claim(ClaimTypes.Role, user.Role),
                    new Claim("employeeId", user.EmployeeId?.ToString() ?? "")
                ]),
                Issuer = jwt["Issuer"],
                Audience = jwt["Audience"],
                Expires = DateTime.UtcNow.AddHours(8),
                SigningCredentials = new SigningCredentials(
                    new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt["Key"]!)),
                    SecurityAlgorithms.HmacSha256)
            };

            var token = new JsonWebTokenHandler().CreateToken(descriptor);

            return Ok(new
            {
                token,
                role = user.Role,
                name = user.Employee != null
                ? $"{user.Employee.FirstName} {user.Employee.LastName}".Trim(): "Admin",
                employeeId = user.EmployeeId
            });
        }
    }
}