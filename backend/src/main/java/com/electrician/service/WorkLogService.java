package com.electrician.service;

import com.electrician.dto.AttendanceDto;
import com.electrician.dto.WorkLogDto;
import com.electrician.dto.WorkLogEndRequest;
import com.electrician.dto.WorkLogManualRequest;
import com.electrician.dto.WorkLogStartRequest;
import com.electrician.entity.*;
import com.electrician.exception.BadRequestException;
import com.electrician.exception.ResourceNotFoundException;
import com.electrician.repository.AttendanceRepository;
import com.electrician.repository.EmployeeRepository;
import com.electrician.repository.WorkLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class WorkLogService {

    private final WorkLogRepository workLogRepository;
    private final EmployeeRepository employeeRepository;
    private final AttendanceRepository attendanceRepository;
    private final AttendanceService attendanceService;

    private static final ZoneId KOLKATA_ZONE = ZoneId.of("Asia/Kolkata");

    public WorkLogService(WorkLogRepository workLogRepository,
                          EmployeeRepository employeeRepository,
                          AttendanceRepository attendanceRepository,
                          AttendanceService attendanceService) {
        this.workLogRepository = workLogRepository;
        this.employeeRepository = employeeRepository;
        this.attendanceRepository = attendanceRepository;
        this.attendanceService = attendanceService;
    }

    @Transactional
    public WorkLogDto startWork(Long employeeId, WorkLogStartRequest request) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + employeeId));

        if (employee.getStatus() == EmployeeStatus.INACTIVE) {
            throw new BadRequestException("Cannot start work for an inactive employee");
        }

        // Validate that an employee cannot start a second work session while already WORKING
        Optional<WorkLog> activeSession = workLogRepository.findFirstByEmployeeIdAndStatusOrderByStartTimeDesc(
                employeeId, WorkStatus.WORKING);
        if (activeSession.isPresent()) {
            throw new BadRequestException("Employee is already working. Please end current work session first.");
        }

        LocalDateTime now = LocalDateTime.now(KOLKATA_ZONE);
        LocalDate today = now.toLocalDate();

        WorkLog workLog = new WorkLog(
                employeeId,
                today,
                now,
                request.getLatitude(),
                request.getLongitude(),
                request.getNotes()
        );

        WorkLog saved = workLogRepository.save(workLog);

        // Auto mark or update attendance for today as PRESENT and set work start time
        Optional<Attendance> todayAttOpt = attendanceRepository.findByEmployeeIdAndAttendanceDate(employeeId, today);
        if (todayAttOpt.isPresent()) {
            Attendance att = todayAttOpt.get();
            att.setStatus(AttendanceStatus.PRESENT);
            if (att.getWorkStartTime() == null) {
                att.setWorkStartTime(now.toLocalTime());
            }
            attendanceRepository.save(att);
        } else {
            AttendanceDto attendanceDto = new AttendanceDto();
            attendanceDto.setEmployeeId(employeeId);
            attendanceDto.setAttendanceDate(today);
            attendanceDto.setStatus(AttendanceStatus.PRESENT);
            attendanceDto.setNumberOfShifts(BigDecimal.valueOf(1.0));
            attendanceDto.setWorkStartTime(now.toLocalTime());
            attendanceDto.setNotes("Auto-marked via Start Work GPS session");
            attendanceService.saveOrUpdateAttendance(attendanceDto);
        }

        return mapToDto(saved, employee);
    }

    @Transactional
    public WorkLogDto endWork(Long employeeId, WorkLogEndRequest request) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + employeeId));

        WorkLog workLog;
        if (request.getWorkLogId() != null) {
            workLog = workLogRepository.findById(request.getWorkLogId())
                    .orElseThrow(() -> new ResourceNotFoundException("Work session not found with id: " + request.getWorkLogId()));
            if (!workLog.getEmployeeId().equals(employeeId)) {
                throw new BadRequestException("Unauthorized access to work session");
            }
        } else {
            workLog = workLogRepository.findFirstByEmployeeIdAndStatusOrderByStartTimeDesc(employeeId, WorkStatus.WORKING)
                    .orElseThrow(() -> new BadRequestException("No active work session found to end"));
        }

        if (workLog.getStatus() == WorkStatus.COMPLETED) {
            throw new BadRequestException("This work session has already been completed");
        }

        LocalDateTime now = LocalDateTime.now(KOLKATA_ZONE);
        workLog.setEndTime(now);
        workLog.setEndLatitude(request.getLatitude());
        workLog.setEndLongitude(request.getLongitude());
        workLog.setStatus(WorkStatus.COMPLETED);
        if (request.getNotes() != null) {
            workLog.setNotes(request.getNotes());
        }

        WorkLog saved = workLogRepository.save(workLog);

        // Update today's attendance with end time and shifts worked
        Optional<Attendance> todayAtt = attendanceRepository.findByEmployeeIdAndAttendanceDate(
                employeeId, saved.getWorkDate());
        if (todayAtt.isPresent()) {
            Attendance att = todayAtt.get();
            att.setWorkEndTime(now.toLocalTime());
            if (request.getShiftsWorked() != null && request.getShiftsWorked().compareTo(BigDecimal.ZERO) > 0) {
                att.setNumberOfShifts(request.getShiftsWorked());
            }
            attendanceRepository.save(att);
        } else {
            AttendanceDto attendanceDto = new AttendanceDto();
            attendanceDto.setEmployeeId(employeeId);
            attendanceDto.setAttendanceDate(saved.getWorkDate());
            attendanceDto.setStatus(AttendanceStatus.PRESENT);
            attendanceDto.setNumberOfShifts(request.getShiftsWorked() != null ? request.getShiftsWorked() : BigDecimal.valueOf(1.0));
            attendanceDto.setWorkEndTime(now.toLocalTime());
            attendanceDto.setNotes("Completed work session");
            attendanceService.saveOrUpdateAttendance(attendanceDto);
        }

        return mapToDto(saved, employee);
    }

    @Transactional(readOnly = true)
    public Optional<WorkLogDto> getActiveSession(Long employeeId) {
        return workLogRepository.findFirstByEmployeeIdAndStatusOrderByStartTimeDesc(employeeId, WorkStatus.WORKING)
                .map(log -> {
                    Employee employee = employeeRepository.findById(employeeId).orElse(null);
                    return mapToDto(log, employee);
                });
    }

    @Transactional(readOnly = true)
    public List<WorkLogDto> getWorkHistory(Long employeeId, LocalDate startDate, LocalDate endDate) {
        List<WorkLog> list;
        if (employeeId != null) {
            if (startDate != null && endDate != null) {
                list = workLogRepository.findByWorkDateBetweenOrderByStartTimeDesc(startDate, endDate)
                        .stream().filter(w -> w.getEmployeeId().equals(employeeId)).collect(Collectors.toList());
            } else {
                list = workLogRepository.findByEmployeeIdOrderByStartTimeDesc(employeeId);
            }
        } else {
            if (startDate != null && endDate != null) {
                list = workLogRepository.findByWorkDateBetweenOrderByStartTimeDesc(startDate, endDate);
            } else {
                LocalDate now = LocalDate.now(KOLKATA_ZONE);
                list = workLogRepository.findByWorkDateBetweenOrderByStartTimeDesc(now.minusDays(30), now);
            }
        }

        Map<Long, Employee> employeeMap = employeeRepository.findAll().stream()
                .collect(Collectors.toMap(Employee::getId, e -> e));

        return list.stream()
                .map(w -> mapToDto(w, employeeMap.get(w.getEmployeeId())))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<WorkLogDto> getTodayWorkLogs() {
        LocalDate today = LocalDate.now(KOLKATA_ZONE);
        List<WorkLog> list = workLogRepository.findByWorkDateOrderByStartTimeDesc(today);
        Map<Long, Employee> employeeMap = employeeRepository.findAll().stream()
                .collect(Collectors.toMap(Employee::getId, e -> e));

        return list.stream()
                .map(w -> mapToDto(w, employeeMap.get(w.getEmployeeId())))
                .collect(Collectors.toList());
    }

    @Transactional
    public WorkLogDto createManualWorkLog(WorkLogManualRequest request) {
        if (request.getEmployeeId() == null) {
            throw new BadRequestException("Employee ID is required");
        }
        Employee employee = employeeRepository.findById(request.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + request.getEmployeeId()));

        LocalDate workDate = request.getWorkDate() != null ? request.getWorkDate() : LocalDate.now(KOLKATA_ZONE);
        LocalDateTime startTime = request.getStartTime() != null ? request.getStartTime() : workDate.atTime(9, 0);

        WorkLog workLog = new WorkLog();
        workLog.setEmployeeId(employee.getId());
        workLog.setWorkDate(workDate);
        workLog.setStartTime(startTime);
        workLog.setEndTime(request.getEndTime());
        workLog.setStatus(request.getStatus() != null ? request.getStatus() : (request.getEndTime() != null ? WorkStatus.COMPLETED : WorkStatus.WORKING));
        workLog.setNotes(request.getNotes());
        workLog.setStartLatitude(request.getStartLatitude());
        workLog.setStartLongitude(request.getStartLongitude());
        workLog.setEndLatitude(request.getEndLatitude());
        workLog.setEndLongitude(request.getEndLongitude());

        WorkLog saved = workLogRepository.save(workLog);

        if (Boolean.TRUE.equals(request.getSyncAttendance())) {
            Optional<Attendance> todayAtt = attendanceRepository.findByEmployeeIdAndAttendanceDate(employee.getId(), workDate);
            if (todayAtt.isPresent()) {
                Attendance att = todayAtt.get();
                att.setStatus(AttendanceStatus.PRESENT);
                if (att.getWorkStartTime() == null && startTime != null) {
                    att.setWorkStartTime(startTime.toLocalTime());
                }
                if (request.getEndTime() != null) {
                    att.setWorkEndTime(request.getEndTime().toLocalTime());
                }
                attendanceRepository.save(att);
            } else {
                AttendanceDto attDto = new AttendanceDto();
                attDto.setEmployeeId(employee.getId());
                attDto.setAttendanceDate(workDate);
                attDto.setStatus(AttendanceStatus.PRESENT);
                attDto.setNumberOfShifts(BigDecimal.valueOf(1.0));
                attDto.setWorkStartTime(startTime != null ? startTime.toLocalTime() : null);
                if (request.getEndTime() != null) {
                    attDto.setWorkEndTime(request.getEndTime().toLocalTime());
                }
                attDto.setNotes("Created via Admin manual work log");
                attendanceService.saveOrUpdateAttendance(attDto);
            }
        }

        return mapToDto(saved, employee);
    }

    @Transactional
    public WorkLogDto updateWorkLog(Long workLogId, WorkLogManualRequest request) {
        WorkLog workLog = workLogRepository.findById(workLogId)
                .orElseThrow(() -> new ResourceNotFoundException("Work session not found with id: " + workLogId));

        if (request.getEmployeeId() != null) {
            employeeRepository.findById(request.getEmployeeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + request.getEmployeeId()));
            workLog.setEmployeeId(request.getEmployeeId());
        }

        if (request.getWorkDate() != null) {
            workLog.setWorkDate(request.getWorkDate());
        }
        if (request.getStartTime() != null) {
            workLog.setStartTime(request.getStartTime());
        }
        if (request.getEndTime() != null) {
            workLog.setEndTime(request.getEndTime());
        }
        if (request.getStatus() != null) {
            workLog.setStatus(request.getStatus());
        }
        if (request.getNotes() != null) {
            workLog.setNotes(request.getNotes());
        }
        if (request.getStartLatitude() != null) {
            workLog.setStartLatitude(request.getStartLatitude());
        }
        if (request.getStartLongitude() != null) {
            workLog.setStartLongitude(request.getStartLongitude());
        }
        if (request.getEndLatitude() != null) {
            workLog.setEndLatitude(request.getEndLatitude());
        }
        if (request.getEndLongitude() != null) {
            workLog.setEndLongitude(request.getEndLongitude());
        }

        WorkLog saved = workLogRepository.save(workLog);
        Employee employee = employeeRepository.findById(saved.getEmployeeId()).orElse(null);
        return mapToDto(saved, employee);
    }

    @Transactional
    public void deleteWorkLog(Long workLogId) {
        if (!workLogRepository.existsById(workLogId)) {
            throw new ResourceNotFoundException("Work session not found with id: " + workLogId);
        }
        workLogRepository.deleteById(workLogId);
    }

    private WorkLogDto mapToDto(WorkLog log, Employee employee) {
        WorkLogDto dto = new WorkLogDto();
        dto.setId(log.getId());
        dto.setEmployeeId(log.getEmployeeId());
        dto.setEmployeeName(employee != null ? employee.getName() : "Unknown");
        dto.setEmployeeCode(employee != null ? employee.getEmployeeCode() : "N/A");
        dto.setEmployeePhone(employee != null ? employee.getPhone() : null);
        dto.setWorkDate(log.getWorkDate());
        dto.setStartTime(log.getStartTime());
        dto.setEndTime(log.getEndTime());
        dto.setStartLatitude(log.getStartLatitude());
        dto.setStartLongitude(log.getStartLongitude());
        dto.setEndLatitude(log.getEndLatitude());
        dto.setEndLongitude(log.getEndLongitude());
        dto.setStatus(log.getStatus());
        dto.setNotes(log.getNotes());

        if (log.getStartTime() != null) {
            LocalDateTime end = log.getEndTime() != null ? log.getEndTime() : LocalDateTime.now(KOLKATA_ZONE);
            dto.setDurationMinutes(Duration.between(log.getStartTime(), end).toMinutes());
        }

        return dto;
    }
}
