package com.electrician.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class WeeklySalarySummaryDto {
    private LocalDate weekStartDate;
    private LocalDate weekEndDate;
    private String weekLabel;
    private long totalEmployees = 0;
    private BigDecimal totalCrewShifts = BigDecimal.ZERO;
    private BigDecimal totalGrossSalary = BigDecimal.ZERO;
    private BigDecimal totalNetSalary = BigDecimal.ZERO;
    private BigDecimal totalPaidSalary = BigDecimal.ZERO;
    private BigDecimal totalPendingSalary = BigDecimal.ZERO;
    private List<WeeklyEmployeeSalaryDto> employees = new ArrayList<>();

    public WeeklySalarySummaryDto() {
    }

    public LocalDate getWeekStartDate() {
        return weekStartDate;
    }

    public void setWeekStartDate(LocalDate weekStartDate) {
        this.weekStartDate = weekStartDate;
    }

    public LocalDate getWeekEndDate() {
        return weekEndDate;
    }

    public void setWeekEndDate(LocalDate weekEndDate) {
        this.weekEndDate = weekEndDate;
    }

    public String getWeekLabel() {
        return weekLabel;
    }

    public void setWeekLabel(String weekLabel) {
        this.weekLabel = weekLabel;
    }

    public long getTotalEmployees() {
        return totalEmployees;
    }

    public void setTotalEmployees(long totalEmployees) {
        this.totalEmployees = totalEmployees;
    }

    public BigDecimal getTotalCrewShifts() {
        return totalCrewShifts;
    }

    public void setTotalCrewShifts(BigDecimal totalCrewShifts) {
        this.totalCrewShifts = totalCrewShifts;
    }

    public BigDecimal getTotalGrossSalary() {
        return totalGrossSalary;
    }

    public void setTotalGrossSalary(BigDecimal totalGrossSalary) {
        this.totalGrossSalary = totalGrossSalary;
    }

    public BigDecimal getTotalNetSalary() {
        return totalNetSalary;
    }

    public void setTotalNetSalary(BigDecimal totalNetSalary) {
        this.totalNetSalary = totalNetSalary;
    }

    public BigDecimal getTotalPaidSalary() {
        return totalPaidSalary;
    }

    public void setTotalPaidSalary(BigDecimal totalPaidSalary) {
        this.totalPaidSalary = totalPaidSalary;
    }

    public BigDecimal getTotalPendingSalary() {
        return totalPendingSalary;
    }

    public void setTotalPendingSalary(BigDecimal totalPendingSalary) {
        this.totalPendingSalary = totalPendingSalary;
    }

    public List<WeeklyEmployeeSalaryDto> getEmployees() {
        return employees;
    }

    public void setEmployees(List<WeeklyEmployeeSalaryDto> employees) {
        this.employees = employees;
    }
}
