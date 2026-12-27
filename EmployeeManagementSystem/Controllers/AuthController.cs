using EmployeeManagementSystem.Data;
using EmployeeManagementSystem.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using System.Security.Claims;
using System.Text;

namespace EmployeeManagementSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController(AppDbContext context, IConfiguration config) : ControllerBase
    {
        private readonly PasswordHasher<User> _hasher = new();

        [Authorize]
        [HttpPost("change-password")]
        public async Task<IActionResult> ChangePassword(ChangePasswordDto dto)
        {
            if (!int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var userId))
                return Unauthorized();

            var user = await context.Users.FindAsync(userId);
            if (user == null) return Unauthorized();

            if (_hasher.VerifyHashedPassword(user, user.PasswordHash, dto.CurrentPassword ?? "")
                    == PasswordVerificationResult.Failed)
                return BadRequest("Current password is wrong.");
            if (string.IsNullOrEmpty(dto.NewPassword) || dto.NewPassword.Length < 6)
                return BadRequest("New password must be at least 6 characters.");
            if (dto.NewPassword == dto.CurrentPassword)
                return BadRequest("New password must be different from the current one.");

            user.PasswordHash = _hasher.HashPassword(user, dto.NewPassword);
            await context.SaveChangesAsync();
            return Ok(new { message = "Password changed." });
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