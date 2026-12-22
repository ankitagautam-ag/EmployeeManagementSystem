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
    public class LeaveController(AppDbContext context) : ControllerBase
    {
        private int? CurrentEmployeeId =>
            int.TryParse(User.FindFirst("employeeId")?.Value, out var id) ? id : null;

        [HttpPost]
        public async Task<IActionResult> Request(LeaveRequestDto dto)
        {
            if (CurrentEmployeeId is not int empId) return Unauthorized();
            if (dto.EndDate < dto.StartDate)
                return BadRequest("End date cannot be before start date.");
            if (string.IsNullOrWhiteSpace(dto.Reason))
                return BadRequest("Please give a reason.");

            var leave = new LeaveRequest
            {
                EmployeeId = empId,
                StartDate = dto.StartDate,
                EndDate = dto.EndDate,
                Reason = dto.Reason.Trim()
            };
            context.LeaveRequests.Add(leave);
            await context.SaveChangesAsync();
            return Ok(leave);
        }

        [HttpGet("my")]
        public async Task<IActionResult> GetMine()
        {
            if (CurrentEmployeeId is not int empId) return Unauthorized();
            var list = await context.LeaveRequests
                .Where(l => l.EmployeeId == empId)
                .OrderByDescending(l => l.CreatedAt)
                .ToListAsync();
            return Ok(list);
        }

        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAll()
        {
            var list = await context.LeaveRequests
                .Include(l => l.Employee)
                .OrderByDescending(l => l.CreatedAt)
                .ToListAsync();
            return Ok(list);
        }

        [HttpPut("{id}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateStatus(int id, LeaveStatusDto dto)
        {
            if (dto.Status != "Approved" && dto.Status != "Rejected")
                return BadRequest("Status must be Approved or Rejected.");

            var leave = await context.LeaveRequests.FindAsync(id);
            if (leave == null) return NotFound();
            if (leave.Status != "Pending") return BadRequest("This request was already decided.");

            leave.Status = dto.Status;
            await context.SaveChangesAsync();
            return Ok(leave);
        }
    }
}