using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EmployeeManagementSystem.Data;
using EmployeeManagementSystem.Models;

namespace EmployeeManagementSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class AttendanceController(AppDbContext context) : ControllerBase
    {
        private int? CurrentEmployeeId =>
            int.TryParse(User.FindFirst("employeeId")?.Value, out var id) ? id : null;

        [HttpPost("check-in")]
        public async Task<IActionResult> CheckIn()
        {
            if (CurrentEmployeeId is not int empId) return Unauthorized();
            var today = DateOnly.FromDateTime(DateTime.Now);

            if (await context.Attendances.AnyAsync(a => a.EmployeeId == empId && a.Date == today))
                return BadRequest("You already checked in today.");

            var record = new Attendance { EmployeeId = empId, Date = today, CheckIn = DateTime.Now };
            context.Attendances.Add(record);
            await context.SaveChangesAsync();
            return Ok(record);
        }

        [HttpPost("check-out")]
        public async Task<IActionResult> CheckOut()
        {
            if (CurrentEmployeeId is not int empId) return Unauthorized();
            var today = DateOnly.FromDateTime(DateTime.Now);

            var record = await context.Attendances
                .FirstOrDefaultAsync(a => a.EmployeeId == empId && a.Date == today);
            if (record == null) return BadRequest("You have not checked in today.");
            if (record.CheckOut != null) return BadRequest("You already checked out today.");

            record.CheckOut = DateTime.Now;
            await context.SaveChangesAsync();
            return Ok(record);
        }

        [HttpGet("my")]
        public async Task<IActionResult> GetMine()
        {
            if (CurrentEmployeeId is not int empId) return Unauthorized();
            var list = await context.Attendances
                .Where(a => a.EmployeeId == empId)
                .OrderByDescending(a => a.Date)
                .ToListAsync();
            return Ok(list);
        }

        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAll()
        {
            var list = await context.Attendances
                .Include(a => a.Employee)
                .OrderByDescending(a => a.Date)
                .ToListAsync();
            return Ok(list);
        }
    }
}