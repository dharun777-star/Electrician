package com.electrician.service;

import com.electrician.dto.SalaryCalculationRequest;
import com.electrician.dto.SalaryRecordDto;
import com.electrician.dto.SalaryUpdateRequest;
import com.electrician.dto.WeeklyEmployeeSalaryDto;
import com.electrician.dto.WeeklySalarySummaryDto;
import com.electrician.dto.WeeklySalaryUpdateRequest;
import com.electrician.entity.Attendance;
import com.electrician.entity.Employee;
import com.electrician.entity.EmployeeStatus;
import com.electrician.entity.PaymentStatus;
import com.electrician.entity.SalaryRecord;
import com.electrician.entity.WeeklySalaryRecord;
import com.electrician.exception.BadRequestException;
import com.electrician.exception.ResourceNotFoundException;
import com.electrician.repository.AttendanceRepository;
import com.electrician.repository.EmployeeRepository;
import com.electrician.repository.SalaryRecordRepository;
import com.electrician.repository.WeeklySalaryRecordRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class SalaryService {

    private final SalaryRecordRepository salaryRecordRepository;
    private final WeeklySalaryRecordRepository weeklySalaryRecordRepository;
    private final EmployeeRepository employeeRepository;
    private final AttendanceRepository attendanceRepository;

    private static final ZoneId KOLKATA_ZONE = ZoneId.of("Asia/Kolkata");

    public SalaryService(SalaryRecordRepository salaryRecordRepository,
                         WeeklySalaryRecordRepository weeklySalaryRecordRepository,
                         EmployeeRepository employeeRepository,
                         AttendanceRepository attendanceRepository) {
        this.salaryRecordRepository = salaryRecordRepository;
        this.weeklySalaryRecordRepository = weeklySalaryRecordRepository;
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
            if (request.getPaymentStatus() == PaymentStatus.PAID && record.getPaymentDate() == null && request.getPaymentDate() == null) {
                record.setPaymentDate(LocalDate.now(KOLKATA_ZONE));
            } else if (request.getPaymentStatus() == PaymentStatus.PENDING) {
                record.setPaymentDate(null);
            }
        }
        if (request.getPaymentDate() != null && record.getPaymentStatus() != PaymentStatus.PENDING) {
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

    @Transactional(readOnly = true)
    public WeeklySalarySummaryDto getWeeklySalarySummary(LocalDate requestedDate, LocalDate requestedStartDate, LocalDate requestedEndDate) {
        LocalDate monday;
        LocalDate saturday;
        LocalDate searchEnd;

        if (requestedStartDate != null) {
            monday = requestedStartDate;
            saturday = requestedEndDate != null ? requestedEndDate : monday.plusDays(5);
            searchEnd = saturday.isAfter(monday.plusDays(5)) ? saturday : monday.plusDays(6);
        } else {
            LocalDate base = requestedDate != null ? requestedDate : LocalDate.now(KOLKATA_ZONE);
            monday = base.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
            saturday = monday.plusDays(5); // Saturday
            searchEnd = monday.plusDays(6); // Also look at Sunday for 7th shift
        }

        DateTimeFormatter dtf = DateTimeFormatter.ofPattern("dd-MM-yyyy");

        List<Employee> employees = employeeRepository.findAll();
        List<Attendance> allWeekAttendances = attendanceRepository.findByAttendanceDateBetweenOrderByAttendanceDateDesc(monday, searchEnd);
        Map<Long, List<Attendance>> attendanceByEmp = allWeekAttendances.stream()
                .collect(Collectors.groupingBy(Attendance::getEmployeeId));

        Map<Long, WeeklySalaryRecord> savedWeeklyByEmp = weeklySalaryRecordRepository.findByWeekStartDate(monday).stream()
                .collect(Collectors.toMap(WeeklySalaryRecord::getEmployeeId, r -> r, (r1, r2) -> r1));

        WeeklySalarySummaryDto summary = new WeeklySalarySummaryDto();
        summary.setWeekStartDate(monday);
        summary.setWeekEndDate(saturday);
        summary.setWeekLabel(String.format("%s to %s (Monday - Saturday)", monday.format(dtf), saturday.format(dtf)));

        List<WeeklyEmployeeSalaryDto> empList = new ArrayList<>();
        BigDecimal totalShiftsAll = BigDecimal.ZERO;
        BigDecimal totalGross = BigDecimal.ZERO;
        BigDecimal totalNet = BigDecimal.ZERO;
        BigDecimal totalPaid = BigDecimal.ZERO;
        BigDecimal totalPending = BigDecimal.ZERO;

        for (Employee emp : employees) {
            List<Attendance> empAtts = attendanceByEmp.getOrDefault(emp.getId(), List.of());
            WeeklySalaryRecord savedWeekly = savedWeeklyByEmp.get(emp.getId());
            WeeklyEmployeeSalaryDto dto = buildWeeklyEmployeeDto(emp, monday, saturday, empAtts, savedWeekly);
            empList.add(dto);

            totalShiftsAll = totalShiftsAll.add(dto.getTotalShifts());
            totalGross = totalGross.add(dto.getShiftSalary());
            totalNet = totalNet.add(dto.getFinalSalary());
            if (dto.getPaymentStatus() == PaymentStatus.PAID) {
                totalPaid = totalPaid.add(dto.getFinalSalary());
            } else {
                totalPending = totalPending.add(dto.getFinalSalary());
            }
        }

        summary.setTotalEmployees(employees.size());
        summary.setTotalCrewShifts(totalShiftsAll);
        summary.setTotalGrossSalary(totalGross);
        summary.setTotalNetSalary(totalNet);
        summary.setTotalPaidSalary(totalPaid);
        summary.setTotalPendingSalary(totalPending);
        summary.setEmployees(empList);

        return summary;
    }

    @Transactional
    public WeeklyEmployeeSalaryDto updateWeeklySalary(WeeklySalaryUpdateRequest request) {
        Employee emp = employeeRepository.findById(request.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + request.getEmployeeId()));

        LocalDate monday = request.getWeekStartDate().with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate saturday = request.getWeekEndDate() != null ? request.getWeekEndDate() : monday.plusDays(5);
        LocalDate searchEnd = saturday.isAfter(monday.plusDays(5)) ? saturday : monday.plusDays(6);

        List<Attendance> empAtts = attendanceRepository.findByEmployeeIdAndAttendanceDateBetweenOrderByAttendanceDateDesc(
                emp.getId(), monday, searchEnd);

        boolean workedSunday = empAtts.stream().anyMatch(a ->
                a.getAttendanceDate().getDayOfWeek() == DayOfWeek.SUNDAY
                        && a.getNumberOfShifts() != null
                        && a.getNumberOfShifts().compareTo(BigDecimal.ZERO) > 0);
        LocalDate actualEnd = workedSunday ? monday.plusDays(6) : saturday;

        BigDecimal totalShifts = empAtts.stream()
                .map(a -> a.getNumberOfShifts() != null ? a.getNumberOfShifts() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal rate = emp.getSalaryPerShift() != null ? emp.getSalaryPerShift() : BigDecimal.ZERO;

        WeeklySalaryRecord record = weeklySalaryRecordRepository
                .findByEmployeeIdAndWeekStartDate(emp.getId(), monday)
                .orElseGet(() -> new WeeklySalaryRecord(emp.getId(), monday, actualEnd, totalShifts, rate));

        record.setWeekEndDate(actualEnd);
        record.setTotalShifts(totalShifts);
        record.setSalaryPerShift(rate);

        if (request.getOvertime() != null) record.setOvertime(request.getOvertime());
        if (request.getBonus() != null) record.setBonus(request.getBonus());
        if (request.getAdvance() != null) record.setAdvance(request.getAdvance());
        if (request.getDeduction() != null) record.setDeduction(request.getDeduction());

        if (request.getPaymentStatus() != null) {
            record.setPaymentStatus(request.getPaymentStatus());
            if (request.getPaymentStatus() == PaymentStatus.PAID) {
                record.setPaymentDate(request.getPaymentDate() != null ? request.getPaymentDate() : LocalDate.now(KOLKATA_ZONE));
            } else {
                record.setPaymentDate(null);
            }
        } else if (request.getPaymentDate() != null) {
            record.setPaymentDate(request.getPaymentDate());
        }

        if (request.getNotes() != null) {
            record.setNotes(request.getNotes());
        }

        record.calculateSalary();
        WeeklySalaryRecord saved = weeklySalaryRecordRepository.save(record);
        return buildWeeklyEmployeeDto(emp, monday, saturday, empAtts, saved);
    }

    private WeeklyEmployeeSalaryDto buildWeeklyEmployeeDto(
            Employee emp, LocalDate monday, LocalDate saturday,
            List<Attendance> empAtts, WeeklySalaryRecord savedWeekly) {
        DateTimeFormatter dtf = DateTimeFormatter.ofPattern("dd-MM-yyyy");

        boolean workedSunday = empAtts.stream().anyMatch(a ->
                a.getAttendanceDate().getDayOfWeek() == DayOfWeek.SUNDAY
                        && a.getNumberOfShifts() != null
                        && a.getNumberOfShifts().compareTo(BigDecimal.ZERO) > 0);
        LocalDate actualEnd = workedSunday ? monday.plusDays(6) : saturday;

        BigDecimal totalShifts = empAtts.stream()
                .map(a -> a.getNumberOfShifts() != null ? a.getNumberOfShifts() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal rate = emp.getSalaryPerShift() != null ? emp.getSalaryPerShift() : BigDecimal.ZERO;
        BigDecimal shiftSalary = totalShifts.multiply(rate);

        BigDecimal overtime = savedWeekly != null && savedWeekly.getOvertime() != null ? savedWeekly.getOvertime() : BigDecimal.ZERO;
        BigDecimal bonus = savedWeekly != null && savedWeekly.getBonus() != null ? savedWeekly.getBonus() : BigDecimal.ZERO;
        BigDecimal advance = savedWeekly != null && savedWeekly.getAdvance() != null ? savedWeekly.getAdvance() : BigDecimal.ZERO;
        BigDecimal deduction = savedWeekly != null && savedWeekly.getDeduction() != null ? savedWeekly.getDeduction() : BigDecimal.ZERO;

        BigDecimal finalSalary = shiftSalary.add(overtime).add(bonus).subtract(advance).subtract(deduction);
        if (finalSalary.compareTo(BigDecimal.ZERO) < 0) {
            finalSalary = BigDecimal.ZERO;
        }

        WeeklyEmployeeSalaryDto dto = new WeeklyEmployeeSalaryDto();
        dto.setEmployeeId(emp.getId());
        dto.setEmployeeCode(emp.getEmployeeCode());
        dto.setEmployeeName(emp.getName());
        dto.setPhone(emp.getPhone());
        dto.setStartDate(monday);
        dto.setEndDate(actualEnd);
        dto.setDateRangeText(String.format("%s to %s", monday.format(dtf), actualEnd.format(dtf)));
        dto.setTotalShifts(totalShifts);
        dto.setSalaryPerShift(rate);
        dto.setShiftSalary(shiftSalary);
        dto.setOvertime(overtime);
        dto.setBonus(bonus);
        dto.setAdvance(advance);
        dto.setDeduction(deduction);
        dto.setFinalSalary(finalSalary);
        dto.setPaymentStatus(savedWeekly != null ? savedWeekly.getPaymentStatus() : PaymentStatus.PENDING);
        dto.setPaymentDate(savedWeekly != null ? savedWeekly.getPaymentDate() : null);
        dto.setNotes(savedWeekly != null ? savedWeekly.getNotes() : null);

        String cleanPhone = emp.getPhone() != null ? emp.getPhone().replaceAll("[^0-9]", "") : "";
        if (cleanPhone.length() > 10 && cleanPhone.startsWith("91")) {
            cleanPhone = cleanPhone.substring(cleanPhone.length() - 10);
        }
        if (!cleanPhone.isEmpty()) {
            dto.setUpiId(cleanPhone + "@upi");
            String note = "Weekly_Salary_" + monday.format(dtf) + "_to_" + actualEnd.format(dtf);
            String upiUrl = String.format("upi://pay?pa=%s@upi&pn=%s&am=%s&cu=INR&tn=%s",
                    cleanPhone,
                    URLEncoder.encode(emp.getName(), StandardCharsets.UTF_8).replace("+", "%20"),
                    finalSalary.stripTrailingZeros().toPlainString(),
                    note
            );
            dto.setUpiPaymentUrl(upiUrl);
        }

        return dto;
    }

    private SalaryRecordDto mapToDto(SalaryRecord record, Employee employee) {
        SalaryRecordDto dto = new SalaryRecordDto();
        dto.setId(record.getId());
        dto.setEmployeeId(record.getEmployeeId());
        dto.setEmployeeName(employee != null ? employee.getName() : "Unknown");
        dto.setEmployeeCode(employee != null ? employee.getEmployeeCode() : "N/A");
        dto.setEmployeePhone(employee != null ? employee.getPhone() : null);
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
