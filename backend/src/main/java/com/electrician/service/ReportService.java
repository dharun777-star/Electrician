package com.electrician.service;

import com.electrician.dto.ReportDto;
import com.electrician.entity.Attendance;
import com.electrician.entity.Employee;
import com.electrician.entity.PaymentStatus;
import com.electrician.entity.SalaryRecord;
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
import java.util.stream.Collectors;

@Service
public class ReportService {

    private final EmployeeRepository employeeRepository;
    private final AttendanceRepository attendanceRepository;
    private final SalaryRecordRepository salaryRecordRepository;

    private static final ZoneId KOLKATA_ZONE = ZoneId.of("Asia/Kolkata");

    public ReportService(EmployeeRepository employeeRepository,
                         AttendanceRepository attendanceRepository,
                         SalaryRecordRepository salaryRecordRepository) {
        this.employeeRepository = employeeRepository;
        this.attendanceRepository = attendanceRepository;
        this.salaryRecordRepository = salaryRecordRepository;
    }

    @Transactional(readOnly = true)
    public ReportDto generateReport(String period, Long employeeId, LocalDate startDate, LocalDate endDate, String month) {
        LocalDate start;
        LocalDate end;
        LocalDate today = LocalDate.now(KOLKATA_ZONE);

        if ("DAILY".equalsIgnoreCase(period)) {
            start = startDate != null ? startDate : today;
            end = start;
        } else if ("WEEKLY".equalsIgnoreCase(period)) {
            start = startDate != null ? startDate : today.minusDays(6);
            end = endDate != null ? endDate : today;
        } else {
            // MONTHLY
            if (month != null && month.matches("^\\d{4}-(0[1-9]|1[0-2])$")) {
                YearMonth ym = YearMonth.parse(month);
                start = ym.atDay(1);
                end = ym.atEndOfMonth();
            } else {
                YearMonth ym = YearMonth.now(KOLKATA_ZONE);
                start = ym.atDay(1);
                end = ym.atEndOfMonth();
            }
        }

        List<Employee> targetEmployees;
        if (employeeId != null) {
            targetEmployees = employeeRepository.findById(employeeId).map(List::of).orElse(List.of());
        } else {
            targetEmployees = employeeRepository.findAll();
        }

        List<Attendance> attendances = attendanceRepository.findByAttendanceDateBetweenOrderByAttendanceDateDesc(start, end);
        Map<Long, List<Attendance>> empAttendanceMap = attendances.stream()
                .collect(Collectors.groupingBy(Attendance::getEmployeeId));

        String targetMonth = YearMonth.from(start).toString();
        Map<Long, SalaryRecord> salaryMap = salaryRecordRepository.findBySalaryMonth(targetMonth).stream()
                .collect(Collectors.toMap(SalaryRecord::getEmployeeId, s -> s, (s1, s2) -> s1));

        ReportDto report = new ReportDto();
        report.setPeriod(period != null ? period.toUpperCase() : "MONTHLY");
        report.setStartDate(start);
        report.setEndDate(end);

        List<ReportDto.ReportItemDto> items = new ArrayList<>();
        long totalPresent = 0;
        long totalAbsent = 0;
        BigDecimal sumShifts = BigDecimal.ZERO;
        BigDecimal sumShiftSalary = BigDecimal.ZERO;
        BigDecimal sumOvertime = BigDecimal.ZERO;
        BigDecimal sumBonus = BigDecimal.ZERO;
        BigDecimal sumAdvance = BigDecimal.ZERO;
        BigDecimal sumDeduction = BigDecimal.ZERO;
        BigDecimal sumFinalSalary = BigDecimal.ZERO;

        for (Employee emp : targetEmployees) {
            List<Attendance> empAtts = empAttendanceMap.getOrDefault(emp.getId(), List.of());
            long presentCount = empAtts.stream()
                    .filter(a -> a.getStatus().name().equals("PRESENT") || a.getStatus().name().equals("HALF_DAY"))
                    .count();
            long absentCount = empAtts.stream()
                    .filter(a -> a.getStatus().name().equals("ABSENT") || a.getStatus().name().equals("LEAVE"))
                    .count();

            BigDecimal shifts = empAtts.stream()
                    .filter(a -> a.getStatus().name().equals("PRESENT") || a.getStatus().name().equals("HALF_DAY"))
                    .map(Attendance::getNumberOfShifts)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            BigDecimal shiftSal = shifts.multiply(emp.getSalaryPerShift());

            SalaryRecord sRec = salaryMap.get(emp.getId());
            BigDecimal overtime = sRec != null ? sRec.getOvertime() : BigDecimal.ZERO;
            BigDecimal bonus = sRec != null ? sRec.getBonus() : BigDecimal.ZERO;
            BigDecimal advance = sRec != null ? sRec.getAdvance() : BigDecimal.ZERO;
            BigDecimal deduction = sRec != null ? sRec.getDeduction() : BigDecimal.ZERO;

            BigDecimal finalSal = shiftSal.add(overtime).add(bonus).subtract(advance).subtract(deduction);
            if (finalSal.compareTo(BigDecimal.ZERO) < 0) {
                finalSal = BigDecimal.ZERO;
            }

            ReportDto.ReportItemDto item = new ReportDto.ReportItemDto();
            item.setEmployeeId(emp.getId());
            item.setEmployeeCode(emp.getEmployeeCode());
            item.setEmployeeName(emp.getName());
            item.setPresentDays(presentCount);
            item.setTotalShifts(shifts);
            item.setSalaryPerShift(emp.getSalaryPerShift());
            item.setShiftSalary(shiftSal);
            item.setOvertime(overtime);
            item.setBonus(bonus);
            item.setAdvance(advance);
            item.setDeduction(deduction);
            item.setFinalSalary(finalSal);
            item.setPaymentStatus(sRec != null ? sRec.getPaymentStatus().name() : PaymentStatus.PENDING.name());

            items.add(item);

            totalPresent += presentCount;
            totalAbsent += absentCount;
            sumShifts = sumShifts.add(shifts);
            sumShiftSalary = sumShiftSalary.add(shiftSal);
            sumOvertime = sumOvertime.add(overtime);
            sumBonus = sumBonus.add(bonus);
            sumAdvance = sumAdvance.add(advance);
            sumDeduction = sumDeduction.add(deduction);
            sumFinalSalary = sumFinalSalary.add(finalSal);
        }

        report.setTotalPresent(totalPresent);
        report.setTotalAbsent(totalAbsent);
        report.setTotalShifts(sumShifts);
        report.setTotalShiftSalary(sumShiftSalary);
        report.setTotalOvertime(sumOvertime);
        report.setTotalBonus(sumBonus);
        report.setTotalAdvance(sumAdvance);
        report.setTotalDeduction(sumDeduction);
        report.setTotalFinalSalary(sumFinalSalary);
        report.setItems(items);

        return report;
    }
}
