package com.electrician.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class ReportDto {
    private String period; // DAILY, WEEKLY, MONTHLY
    private LocalDate startDate;
    private LocalDate endDate;
    private long totalPresent;
    private long totalAbsent;
    private BigDecimal totalShifts = BigDecimal.ZERO;
    private BigDecimal totalShiftSalary = BigDecimal.ZERO;
    private BigDecimal totalOvertime = BigDecimal.ZERO;
    private BigDecimal totalBonus = BigDecimal.ZERO;
    private BigDecimal totalAdvance = BigDecimal.ZERO;
    private BigDecimal totalDeduction = BigDecimal.ZERO;
    private BigDecimal totalFinalSalary = BigDecimal.ZERO;
    private List<ReportItemDto> items;

    public ReportDto() {
    }

    public static class ReportItemDto {
        private Long employeeId;
        private String employeeCode;
        private String employeeName;
        private long presentDays;
        private BigDecimal totalShifts = BigDecimal.ZERO;
        private BigDecimal salaryPerShift = BigDecimal.ZERO;
        private BigDecimal shiftSalary = BigDecimal.ZERO;
        private BigDecimal overtime = BigDecimal.ZERO;
        private BigDecimal bonus = BigDecimal.ZERO;
        private BigDecimal advance = BigDecimal.ZERO;
        private BigDecimal deduction = BigDecimal.ZERO;
        private BigDecimal finalSalary = BigDecimal.ZERO;
        private String paymentStatus;

        public ReportItemDto() {
        }

        public Long getEmployeeId() {
            return employeeId;
        }

        public void setEmployeeId(Long employeeId) {
            this.employeeId = employeeId;
        }

        public String getEmployeeCode() {
            return employeeCode;
        }

        public void setEmployeeCode(String employeeCode) {
            this.employeeCode = employeeCode;
        }

        public String getEmployeeName() {
            return employeeName;
        }

        public void setEmployeeName(String employeeName) {
            this.employeeName = employeeName;
        }

        public long getPresentDays() {
            return presentDays;
        }

        public void setPresentDays(long presentDays) {
            this.presentDays = presentDays;
        }

        public BigDecimal getTotalShifts() {
            return totalShifts;
        }

        public void setTotalShifts(BigDecimal totalShifts) {
            this.totalShifts = totalShifts;
        }

        public BigDecimal getSalaryPerShift() {
            return salaryPerShift;
        }

        public void setSalaryPerShift(BigDecimal salaryPerShift) {
            this.salaryPerShift = salaryPerShift;
        }

        public BigDecimal getShiftSalary() {
            return shiftSalary;
        }

        public void setShiftSalary(BigDecimal shiftSalary) {
            this.shiftSalary = shiftSalary;
        }

        public BigDecimal getOvertime() {
            return overtime;
        }

        public void setOvertime(BigDecimal overtime) {
            this.overtime = overtime;
        }

        public BigDecimal getBonus() {
            return bonus;
        }

        public void setBonus(BigDecimal bonus) {
            this.bonus = bonus;
        }

        public BigDecimal getAdvance() {
            return advance;
        }

        public void setAdvance(BigDecimal advance) {
            this.advance = advance;
        }

        public BigDecimal getDeduction() {
            return deduction;
        }

        public void setDeduction(BigDecimal deduction) {
            this.deduction = deduction;
        }

        public BigDecimal getFinalSalary() {
            return finalSalary;
        }

        public void setFinalSalary(BigDecimal finalSalary) {
            this.finalSalary = finalSalary;
        }

        public String getPaymentStatus() {
            return paymentStatus;
        }

        public void setPaymentStatus(String paymentStatus) {
            this.paymentStatus = paymentStatus;
        }
    }

    public String getPeriod() {
        return period;
    }

    public void setPeriod(String period) {
        this.period = period;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public long getTotalPresent() {
        return totalPresent;
    }

    public void setTotalPresent(long totalPresent) {
        this.totalPresent = totalPresent;
    }

    public long getTotalAbsent() {
        return totalAbsent;
    }

    public void setTotalAbsent(long totalAbsent) {
        this.totalAbsent = totalAbsent;
    }

    public BigDecimal getTotalShifts() {
        return totalShifts;
    }

    public void setTotalShifts(BigDecimal totalShifts) {
        this.totalShifts = totalShifts;
    }

    public BigDecimal getTotalShiftSalary() {
        return totalShiftSalary;
    }

    public void setTotalShiftSalary(BigDecimal totalShiftSalary) {
        this.totalShiftSalary = totalShiftSalary;
    }

    public BigDecimal getTotalOvertime() {
        return totalOvertime;
    }

    public void setTotalOvertime(BigDecimal totalOvertime) {
        this.totalOvertime = totalOvertime;
    }

    public BigDecimal getTotalBonus() {
        return totalBonus;
    }

    public void setTotalBonus(BigDecimal totalBonus) {
        this.totalBonus = totalBonus;
    }

    public BigDecimal getTotalAdvance() {
        return totalAdvance;
    }

    public void setTotalAdvance(BigDecimal totalAdvance) {
        this.totalAdvance = totalAdvance;
    }

    public BigDecimal getTotalDeduction() {
        return totalDeduction;
    }

    public void setTotalDeduction(BigDecimal totalDeduction) {
        this.totalDeduction = totalDeduction;
    }

    public BigDecimal getTotalFinalSalary() {
        return totalFinalSalary;
    }

    public void setTotalFinalSalary(BigDecimal totalFinalSalary) {
        this.totalFinalSalary = totalFinalSalary;
    }

    public List<ReportItemDto> getItems() {
        return items;
    }

    public void setItems(List<ReportItemDto> items) {
        this.items = items;
    }
}
