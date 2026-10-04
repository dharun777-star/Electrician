package com.electrician.service;

import com.electrician.dto.SalaryCalculationRequest;
import com.electrician.dto.SalaryRecordDto;
import com.electrician.dto.SalaryUpdateRequest;
import com.electrician.entity.Employee;
import com.electrician.entity.EmployeeStatus;
import com.electrician.entity.PaymentStatus;
import com.electrician.entity.SalaryRecord;
import com.electrician.exception.BadRequestException;
import com.electrician.exception.ResourceNotFoundException;
import com.electrician.repository.AttendanceRepository;
import com.electrician.repository.EmployeeRepository;
import com.electrician.repository.SalaryRecordRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class SalaryService {

    private final SalaryRecordRepository salaryRecordRepository;
    private final EmployeeRepository employeeRepository;
    private final AttendanceRepository attendanceRepository;

    private static final ZoneId KOLKATA_ZONE = ZoneId.of("Asia/Kolkata");

    public SalaryService(SalaryRecordRepository salaryRecordRepository,
                         EmployeeRepository employeeRepository,
                         AttendanceRepository attendanceRepository) {
        this.salaryRecordRepository = salaryRecordRepository;
        this.employeeRepository = employeeRepository;
        this.attendanceRepository = attendanceRepository;
    }

    @Transactional
    public List<SalaryRecordDto> calculateSalaryForMonth(SalaryCalculationRequest request) {
        String month = request.getMonth();
        if (month == null || !month.matches("^\\d{4}-(0[1-9]|1[0-2])$")) {
            throw new BadRequestException("Salary month must be provided in YYYY-MM format");
        }

        YearMonth ym = YearMonth.parse(month);
        LocalDate startOfMonth = ym.atDay(1);
        LocalDate endOfMonth = ym.atEndOfMonth();

        List<Employee> targetEmployees;
        if (request.getEmployeeId() != null) {
            Employee emp = employeeRepository.findById(request.getEmployeeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + request.getEmployeeId()));
            targetEmployees = List.of(emp);
        } else {
            targetEmployees = employeeRepository.findAll();
        }

        List<SalaryRecordDto> results = new ArrayList<>();

        for (Employee emp : targetEmployees) {
            BigDecimal totalShifts = attendanceRepository.sumShiftsForEmployeeInMonth(
                    emp.getId(), startOfMonth, endOfMonth);

            if (totalShifts == null) {
                totalShifts = BigDecimal.ZERO;
            }

            Optional<SalaryRecord> existing = salaryRecordRepository.findByEmployeeIdAndSalaryMonth(emp.getId(), month);
            SalaryRecord record;

            if (existing.isPresent()) {
                record = existing.get();
                record.setTotalShifts(totalShifts);
                record.setSalaryPerShift(emp.getSalaryPerShift());
                record.calculateSalary();
            } else {
                record = new SalaryRecord(emp.getId(), month, totalShifts, emp.getSalaryPerShift());
            }

            SalaryRecord saved = salaryRecordRepository.save(record);
            results.add(mapToDto(saved, emp));
        }

        return results;
    }

    @Transactional
    public SalaryRecordDto updateSalaryRecord(Long id, SalaryUpdateRequest request) {
        SalaryRecord record = salaryRecordRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Salary record not found with id: " + id));

        Employee emp = employeeRepository.findById(record.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + record.getEmployeeId()));

        if (request.getOvertime() != null) {
            record.setOvertime(request.getOvertime());
        }
        if (request.getBonus() != null) {
            record.setBonus(request.getBonus());
        }
        if (request.getAdvance() != null) {
            record.setAdvance(request.getAdvance());
        }
        if (request.getDeduction() != null) {
            record.setDeduction(request.getDeduction());
        }
        if (request.getPaymentStatus() != null) {
            record.setPaymentStatus(request.getPaymentStatus());
            if (request.getPaymentStatus() == PaymentStatus.PAID && record.getPaymentDate() == null) {
                record.setPaymentDate(LocalDate.now(KOLKATA_ZONE));
            }
        }
        if (request.getPaymentDate() != null) {
            record.setPaymentDate(request.getPaymentDate());
        }
        if (request.getNotes() != null) {
            record.setNotes(request.getNotes());
        }

        record.calculateSalary();
        SalaryRecord saved = salaryRecordRepository.save(record);
        return mapToDto(saved, emp);
    }

    @Transactional(readOnly = true)
    public List<SalaryRecordDto> getSalaryRecordsForMonth(String month) {
        String targetMonth = month != null ? month : YearMonth.now(KOLKATA_ZONE).toString();
        List<SalaryRecord> list = salaryRecordRepository.findBySalaryMonth(targetMonth);

        Map<Long, Employee> employeeMap = employeeRepository.findAll().stream()
                .collect(Collectors.toMap(Employee::getId, e -> e));

        return list.stream()
                .map(s -> mapToDto(s, employeeMap.get(s.getEmployeeId())))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<SalaryRecordDto> getEmployeeSalaryHistory(Long employeeId) {
        Employee emp = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + employeeId));

        List<SalaryRecord> list = salaryRecordRepository.findByEmployeeIdOrderBySalaryMonthDesc(employeeId);
        return list.stream()
                .map(s -> mapToDto(s, emp))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Optional<SalaryRecordDto> getEmployeeSalaryForMonth(Long employeeId, String month) {
        Employee emp = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + employeeId));

        String targetMonth = month != null ? month : YearMonth.now(KOLKATA_ZONE).toString();
        return salaryRecordRepository.findByEmployeeIdAndSalaryMonth(employeeId, targetMonth)
                .map(s -> mapToDto(s, emp));
    }

    private SalaryRecordDto mapToDto(SalaryRecord record, Employee employee) {
        SalaryRecordDto dto = new SalaryRecordDto();
        dto.setId(record.getId());
        dto.setEmployeeId(record.getEmployeeId());
        dto.setEmployeeName(employee != null ? employee.getName() : "Unknown");
        dto.setEmployeeCode(employee != null ? employee.getEmployeeCode() : "N/A");
        dto.setSalaryMonth(record.getSalaryMonth());
        dto.setTotalShifts(record.getTotalShifts());
        dto.setSalaryPerShift(record.getSalaryPerShift());
        dto.setShiftSalary(record.getShiftSalary());
        dto.setOvertime(record.getOvertime());
        dto.setBonus(record.getBonus());
        dto.setAdvance(record.getAdvance());
        dto.setDeduction(record.getDeduction());
        dto.setFinalSalary(record.getFinalSalary());
        dto.setPaymentStatus(record.getPaymentStatus());
        dto.setPaymentDate(record.getPaymentDate());
        dto.setNotes(record.getNotes());
        dto.setCreatedAt(record.getCreatedAt());
        dto.setUpdatedAt(record.getUpdatedAt());
        return dto;
    }
}
