package com.electrician.controller;

import com.electrician.dto.DashboardStatsDto;
import com.electrician.dto.WorkLogDto;
import com.electrician.entity.Attendance;
import com.electrician.entity.Employee;
import com.electrician.exception.BadRequestException;
import com.electrician.repository.AttendanceRepository;
import com.electrician.repository.EmployeeRepository;
import com.electrician.security.UserPrincipal;
import com.electrician.service.DashboardService;
import com.electrician.service.WorkLogService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;
    private final WorkLogService workLogService;
    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;

    private static final ZoneId KOLKATA_ZONE = ZoneId.of("Asia/Kolkata");
    private static final DateTimeFormatter DAY_FORMAT = DateTimeFormatter.ofPattern("EEEE");
    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("dd MMMM yyyy");

    public DashboardController(DashboardService dashboardService,
                               WorkLogService workLogService,
                               AttendanceRepository attendanceRepository,
                               EmployeeRepository employeeRepository) {
        this.dashboardService = dashboardService;
        this.workLogService = workLogService;
        this.attendanceRepository = attendanceRepository;
        this.employeeRepository = employeeRepository;
    }

    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DashboardStatsDto> getDashboardStats() {
        return ResponseEntity.ok(dashboardService.getDashboardStats());
    }

    @GetMapping("/employee-summary")
    public ResponseEntity<Map<String, Object>> getEmployeeSummary(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal.getEmployeeId() == null) {
            throw new BadRequestException("Current user is not associated with an employee profile");
        }

        Long employeeId = userPrincipal.getEmployeeId();
        Employee employee = employeeRepository.findById(employeeId).orElse(null);
        LocalDate today = LocalDate.now(KOLKATA_ZONE);

        Optional<WorkLogDto> activeSession = workLogService.getActiveSession(employeeId);
        Optional<Attendance> todayAttendance = attendanceRepository.findByEmployeeIdAndAttendanceDate(employeeId, today);

        BigDecimal shiftsToday = todayAttendance.map(Attendance::getNumberOfShifts).orElse(BigDecimal.ZERO);
        BigDecimal salaryPerShift = employee != null ? employee.getSalaryPerShift() : BigDecimal.ZERO;
        BigDecimal estimatedSalary = shiftsToday.multiply(salaryPerShift);

        Map<String, Object> summary = new HashMap<>();
        summary.put("employeeName", employee != null ? employee.getName() : "Employee");
        summary.put("employeeCode", employee != null ? employee.getEmployeeCode() : "N/A");
        summary.put("currentDay", today.format(DAY_FORMAT));
        summary.put("currentDateFormatted", today.format(DATE_FORMAT));
        summary.put("isWorking", activeSession.isPresent());
        summary.put("activeSession", activeSession.orElse(null));
        summary.put("attendanceStatus", todayAttendance.map(a -> a.getStatus().name()).orElse("NOT_MARKED"));
        summary.put("todayShifts", shiftsToday);
        summary.put("salaryPerShift", salaryPerShift);
        summary.put("estimatedSalary", estimatedSalary);

        return ResponseEntity.ok(summary);
    }
}
