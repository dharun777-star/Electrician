package com.electrician.dto;

import com.electrician.entity.PaymentStatus;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class WeeklyEmployeeSalaryDto {
    private Long employeeId;
    private String employeeCode;
    private String employeeName;
    private String phone;
    private LocalDate startDate;
    private LocalDate endDate;
    private String dateRangeText;
    private BigDecimal totalShifts = BigDecimal.ZERO;
    private BigDecimal salaryPerShift = BigDecimal.ZERO;
    private BigDecimal shiftSalary = BigDecimal.ZERO;
    private BigDecimal overtime = BigDecimal.ZERO;
    private BigDecimal bonus = BigDecimal.ZERO;
    private BigDecimal advance = BigDecimal.ZERO;
    private BigDecimal deduction = BigDecimal.ZERO;
    private BigDecimal finalSalary = BigDecimal.ZERO;
    private PaymentStatus paymentStatus = PaymentStatus.PENDING;
    private LocalDate paymentDate;
    private String paymentMethod = "GPay / UPI";
    private String upiId;
    private String upiPaymentUrl;
    private String notes;
    private List<AttendanceDto> dailyAttendance = new ArrayList<>();

    public WeeklyEmployeeSalaryDto() {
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

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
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

    public String getDateRangeText() {
        return dateRangeText;
    }

    public void setDateRangeText(String dateRangeText) {
        this.dateRangeText = dateRangeText;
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

    public PaymentStatus getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(PaymentStatus paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public LocalDate getPaymentDate() {
        return paymentDate;
    }

    public void setPaymentDate(LocalDate paymentDate) {
        this.paymentDate = paymentDate;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getUpiId() {
        return upiId;
    }

    public void setUpiId(String upiId) {
        this.upiId = upiId;
    }

    public String getUpiPaymentUrl() {
        return upiPaymentUrl;
    }

    public void setUpiPaymentUrl(String upiPaymentUrl) {
        this.upiPaymentUrl = upiPaymentUrl;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public List<AttendanceDto> getDailyAttendance() {
        return dailyAttendance;
    }

    public void setDailyAttendance(List<AttendanceDto> dailyAttendance) {
        this.dailyAttendance = dailyAttendance;
    }
}
