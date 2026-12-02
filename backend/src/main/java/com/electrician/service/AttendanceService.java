package com.electrician.service;

import com.electrician.dto.AttendanceBulkRequest;
import com.electrician.dto.AttendanceDto;
import com.electrician.entity.Attendance;
import com.electrician.entity.AttendanceStatus;
import com.electrician.entity.Employee;
import com.electrician.entity.EmployeeStatus;
import com.electrician.exception.BadRequestException;
import com.electrician.exception.ResourceNotFoundException;
import com.electrician.repository.AttendanceRepository;
import com.electrician.repository.EmployeeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;
    private static final ZoneId KOLKATA_ZONE = ZoneId.of("Asia/Kolkata");

    public AttendanceService(AttendanceRepository attendanceRepository, EmployeeRepository employeeRepository) {
        this.attendanceRepository = attendanceRepository;
        this.employeeRepository = employeeRepository;
    }

    @Transactional(readOnly = true)
    public List<AttendanceDto> getAttendanceForDate(LocalDate date) {
        LocalDate targetDate = date != null ? date : LocalDate.now(KOLKATA_ZONE);
        String dayOfWeek = targetDate.getDayOfWeek().getDisplayName(TextStyle.FULL, Locale.ENGLISH);

        List<Employee> activeEmployees = employeeRepository.findByStatus(EmployeeStatus.ACTIVE);
        List<Attendance> recorded = attendanceRepository.findByAttendanceDate(targetDate);
        Map<Long, Attendance> recordedMap = recorded.stream()
                .collect(Collectors.toMap(Attendance::getEmployeeId, a -> a, (a1, a2) -> a1));

        List<AttendanceDto> result = new ArrayList<>();
        for (Employee emp : activeEmployees) {
            Attendance att = recordedMap.get(emp.getId());
            if (att != null) {
                result.add(mapToDto(att, emp));
            } else {
                // If not yet marked, provide a default placeholder with PRESENT 1.0 shift
                AttendanceDto defaultDto = new AttendanceDto(
                        null,
                        emp.getId(),
                        emp.getName(),
                        emp.getEmployeeCode(),
                        emp.getPhone(),
                        targetDate,
                        dayOfWeek,
                        AttendanceStatus.PRESENT,
                        BigDecimal.valueOf(1.0),
                        null,
                        null,
                        null,
                        null,
                        null
                );
                result.add(defaultDto);
            }
        }
        return result;
    }

    @Transactional(readOnly = true)
    public List<AttendanceDto> getAttendanceHistory(Long employeeId, LocalDate startDate, LocalDate endDate) {
        List<Attendance> list;
        if (employeeId != null) {
            if (startDate != null && endDate != null) {
                list = attendanceRepository.findByEmployeeIdAndAttendanceDateBetweenOrderByAttendanceDateDesc(employeeId, startDate, endDate);
            } else {
                list = attendanceRepository.findByEmployeeIdOrderByAttendanceDateDesc(employeeId);
            }
        } else {
            if (startDate != null && endDate != null) {
                list = attendanceRepository.findByAttendanceDateBetweenOrderByAttendanceDateDesc(startDate, endDate);
            } else {
                LocalDate now = LocalDate.now(KOLKATA_ZONE);
                list = attendanceRepository.findByAttendanceDateBetweenOrderByAttendanceDateDesc(now.minusDays(30), now);
            }
        }

        Map<Long, Employee> employeeMap = employeeRepository.findAll().stream()
                .collect(Collectors.toMap(Employee::getId, e -> e));

        return list.stream()
                .map(a -> mapToDto(a, employeeMap.get(a.getEmployeeId())))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public AttendanceDto getEmployeeTodayAttendance(Long employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + employeeId));

        LocalDate today = LocalDate.now(KOLKATA_ZONE);
        String dayOfWeek = today.getDayOfWeek().getDisplayName(TextStyle.FULL, Locale.ENGLISH);

        return attendanceRepository.findByEmployeeIdAndAttendanceDate(employeeId, today)
                .map(att -> mapToDto(att, employee))
                .orElseGet(() -> new AttendanceDto(
                        null,
                        employee.getId(),
                        employee.getName(),
                        employee.getEmployeeCode(),
                        employee.getPhone(),
                        today,
                        dayOfWeek,
                        AttendanceStatus.PRESENT,
                        BigDecimal.valueOf(1.0),
                        null,
                        null,
                        "Not checked in yet",
                        null,
                        null
                ));
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getAttendanceSummary(Long employeeId, LocalDate startDate, LocalDate endDate) {
        List<AttendanceDto> history = getAttendanceHistory(employeeId, startDate, endDate);

        long present = 0;
        long halfDay = 0;
        long absent = 0;
        long leave = 0;
        BigDecimal totalShifts = BigDecimal.ZERO;

        for (AttendanceDto a : history) {
            if (a.getStatus() == AttendanceStatus.PRESENT) present++;
            else if (a.getStatus() == AttendanceStatus.HALF_DAY) halfDay++;
            else if (a.getStatus() == AttendanceStatus.ABSENT) absent++;
            else if (a.getStatus() == AttendanceStatus.LEAVE) leave++;

            if (a.getNumberOfShifts() != null) {
                totalShifts = totalShifts.add(a.getNumberOfShifts());
            }
        }

        Map<String, Object> summary = new HashMap<>();
        summary.put("workingDays", history.size());
        summary.put("present", present);
        summary.put("halfDay", halfDay);
        summary.put("absent", absent);
        summary.put("leave", leave);
        summary.put("totalShifts", totalShifts);
        return summary;
    }

    @Transactional
    public AttendanceDto saveOrUpdateAttendance(AttendanceDto dto) {
        if (dto.getEmployeeId() == null) {
            throw new BadRequestException("Employee ID is required");
        }
        if (dto.getAttendanceDate() == null) {
            dto.setAttendanceDate(LocalDate.now(KOLKATA_ZONE));
        }

        Employee employee = employeeRepository.findById(dto.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + dto.getEmployeeId()));

        BigDecimal shifts = dto.getNumberOfShifts();
        if (shifts == null) {
            shifts = determineDefaultShifts(dto.getStatus());
        } else if (shifts.compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("Number of shifts cannot be negative");
        }

        Optional<Attendance> existing = attendanceRepository.findByEmployeeIdAndAttendanceDate(
                dto.getEmployeeId(), dto.getAttendanceDate());

        Attendance attendance;
        if (existing.isPresent()) {
            attendance = existing.get();
            attendance.setStatus(dto.getStatus());
            attendance.setNumberOfShifts(shifts);
            if (dto.getNotes() != null) {
                attendance.setNotes(dto.getNotes());
            }
            if (dto.getStatus() == AttendanceStatus.ABSENT || dto.getStatus() == AttendanceStatus.LEAVE) {
                attendance.setWorkStartTime(null);
                attendance.setWorkEndTime(null);
            } else {
                attendance.setWorkStartTime(dto.getWorkStartTime());
                attendance.setWorkEndTime(dto.getWorkEndTime());
            }
        } else {
            attendance = new Attendance(
                    dto.getEmployeeId(),
                    dto.getAttendanceDate(),
                    dto.getStatus(),
                    shifts,
                    dto.getNotes()
            );
            if (dto.getStatus() == AttendanceStatus.ABSENT || dto.getStatus() == AttendanceStatus.LEAVE) {
                attendance.setWorkStartTime(null);
                attendance.setWorkEndTime(null);
            } else {
                attendance.setWorkStartTime(dto.getWorkStartTime());
                attendance.setWorkEndTime(dto.getWorkEndTime());
            }
        }

        Attendance saved = attendanceRepository.save(attendance);
        return mapToDto(saved, employee);
    }

    @Transactional
    public List<AttendanceDto> saveBulkAttendance(AttendanceBulkRequest request) {
        LocalDate date = request.getAttendanceDate() != null ? request.getAttendanceDate() : LocalDate.now(KOLKATA_ZONE);
        List<AttendanceDto> savedDtos = new ArrayList<>();

        if (request.getRecords() != null) {
            for (AttendanceDto dto : request.getRecords()) {
                dto.setAttendanceDate(date);
                savedDtos.add(saveOrUpdateAttendance(dto));
            }
        }

        return savedDtos;
    }

    private BigDecimal determineDefaultShifts(AttendanceStatus status) {
        if (status == null) return BigDecimal.valueOf(1.0);
        return switch (status) {
            case PRESENT -> BigDecimal.valueOf(1.0);
            case HALF_DAY -> BigDecimal.valueOf(0.5);
            case ABSENT, LEAVE -> BigDecimal.ZERO;
        };
    }

    private AttendanceDto mapToDto(Attendance attendance, Employee employee) {
        return new AttendanceDto(
                attendance.getId(),
                attendance.getEmployeeId(),
                employee != null ? employee.getName() : "Unknown",
                employee != null ? employee.getEmployeeCode() : "N/A",
                employee != null ? employee.getPhone() : null,
                attendance.getAttendanceDate(),
                attendance.getDayOfWeek(),
                attendance.getStatus(),
                attendance.getNumberOfShifts(),
                attendance.getWorkStartTime(),
                attendance.getWorkEndTime(),
                attendance.getNotes(),
                attendance.getCreatedAt(),
                attendance.getUpdatedAt()
        );
    }
}
