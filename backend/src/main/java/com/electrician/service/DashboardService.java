package com.electrician.service;

import com.electrician.dto.ActivityLogDto;
import com.electrician.dto.AttendanceDto;
import com.electrician.dto.BusinessProfileDto;
import com.electrician.dto.DashboardStatsDto;
import com.electrician.entity.AttendanceStatus;
import com.electrician.entity.Employee;
import com.electrician.entity.EmployeeStatus;
import com.electrician.entity.WorkLog;
import com.electrician.entity.WorkStatus;
import com.electrician.repository.AttendanceRepository;
import com.electrician.repository.EmployeeRepository;
import com.electrician.repository.SalaryRecordRepository;
import com.electrician.repository.WorkLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final EmployeeRepository employeeRepository;
    private final AttendanceRepository attendanceRepository;
    private final WorkLogRepository workLogRepository;
    private final SalaryRecordRepository salaryRecordRepository;
    private final AttendanceService attendanceService;
    private final BusinessProfileService businessProfileService;

    private static final ZoneId KOLKATA_ZONE = ZoneId.of("Asia/Kolkata");
    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("hh:mm a");
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd MMMM yyyy");

    public DashboardService(EmployeeRepository employeeRepository,
                            AttendanceRepository attendanceRepository,
                            WorkLogRepository workLogRepository,
                            SalaryRecordRepository salaryRecordRepository,
                            AttendanceService attendanceService,
                            BusinessProfileService businessProfileService) {
        this.employeeRepository = employeeRepository;
        this.attendanceRepository = attendanceRepository;
        this.workLogRepository = workLogRepository;
        this.salaryRecordRepository = salaryRecordRepository;
        this.attendanceService = attendanceService;
        this.businessProfileService = businessProfileService;
    }

    @Transactional(readOnly = true)
    public DashboardStatsDto getDashboardStats() {
        LocalDate today = LocalDate.now(KOLKATA_ZONE);
        String currentMonth = YearMonth.now(KOLKATA_ZONE).toString();

        long totalEmployees = employeeRepository.count();
        long activeEmployees = employeeRepository.countByStatus(EmployeeStatus.ACTIVE);
        long presentToday = attendanceRepository.countByAttendanceDateAndStatus(today, AttendanceStatus.PRESENT);
        long absentToday = attendanceRepository.countByAttendanceDateAndStatus(today, AttendanceStatus.ABSENT);
        long halfDayToday = attendanceRepository.countByAttendanceDateAndStatus(today, AttendanceStatus.HALF_DAY);
        long leaveToday = attendanceRepository.countByAttendanceDateAndStatus(today, AttendanceStatus.LEAVE);
        long currentlyWorking = workLogRepository.countCurrentlyWorkingEmployees(today);

        List<WorkLog> todayLogs = workLogRepository.findByWorkDateOrderByStartTimeDesc(today);
        long completedWorkToday = todayLogs.stream()
                .filter(w -> w.getStatus() == WorkStatus.COMPLETED)
                .count();

        BigDecimal todayShifts = attendanceRepository.sumShiftsByDate(today);
        BigDecimal currentMonthSalary = salaryRecordRepository.sumFinalSalaryByMonth(currentMonth);
        BigDecimal pendingSalary = salaryRecordRepository.sumTotalPendingSalary();

        // Recent activity feed
        List<WorkLog> recentLogs = workLogRepository.findRecentWorkLogs().stream()
                .limit(10)
                .collect(Collectors.toList());

        Map<Long, Employee> employeeMap = employeeRepository.findAll().stream()
                .collect(Collectors.toMap(Employee::getId, e -> e));

        List<ActivityLogDto> activities = new ArrayList<>();
        for (WorkLog log : recentLogs) {
            Employee emp = employeeMap.get(log.getEmployeeId());
            String empName = emp != null ? emp.getName() : "Employee #" + log.getEmployeeId();

            if (log.getEndTime() != null) {
                activities.add(new ActivityLogDto(
                        empName,
                        "Completed Work",
                        log.getEndTime().format(TIME_FORMATTER),
                        log.getEndTime(),
                        "Session ended"
                ));
            }
            if (log.getStartTime() != null) {
                activities.add(new ActivityLogDto(
                        empName,
                        "Started Work",
                        log.getStartTime().format(TIME_FORMATTER),
                        log.getStartTime(),
                        log.getStartLatitude() != null && log.getStartLongitude() != null
                                ? "GPS: " + String.format("%.4f, %.4f", log.getStartLatitude(), log.getStartLongitude())
                                : "No GPS"
                ));
            }
        }

        // Sort activities by timestamp descending
        activities.sort((a, b) -> b.getTimestamp().compareTo(a.getTimestamp()));
        if (activities.size() > 8) {
            activities = activities.subList(0, 8);
        }

        // Get today's attendance records for the live attendance table
        List<AttendanceDto> todayAttendanceList = attendanceService.getAttendanceForDate(today);

        // Configurable business profile
        BusinessProfileDto profile = businessProfileService.getProfile();

        DashboardStatsDto stats = new DashboardStatsDto();
        stats.setTotalEmployees(totalEmployees);
        stats.setActiveEmployees(activeEmployees);
        stats.setPresentToday(presentToday);
        stats.setAbsentToday(absentToday);
        stats.setHalfDayToday(halfDayToday);
        stats.setLeaveToday(leaveToday);
        stats.setCurrentlyWorking(currentlyWorking);
        stats.setCompletedWorkToday(completedWorkToday);
        stats.setTotalShiftsToday(todayShifts != null ? todayShifts : BigDecimal.ZERO);
        stats.setCurrentMonthSalary(currentMonthSalary != null ? currentMonthSalary : BigDecimal.ZERO);
        stats.setPendingSalary(pendingSalary != null ? pendingSalary : BigDecimal.ZERO);

        stats.setCurrentDate(today.format(DATE_FORMATTER));
        stats.setCurrentDay(today.getDayOfWeek().getDisplayName(TextStyle.FULL, Locale.ENGLISH));
        stats.setBusinessName(profile != null && profile.getBusinessName() != null ? profile.getBusinessName() : "R. NIPEKSHA");
        stats.setOwnerName(profile != null && profile.getOwnerName() != null ? profile.getOwnerName() : "J. RAJAMANICKAM");

        stats.setTodayAttendanceList(todayAttendanceList);
        stats.setRecentActivities(activities);

        return stats;
    }
}
