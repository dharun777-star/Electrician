package com.electrician.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class SalaryCalculationRequest {
    private Long employeeId; // Optional: null means calculate for all employees

    @NotBlank(message = "Salary month is required")
    @Pattern(regexp = "^\\d{4}-(0[1-9]|1[0-2])$", message = "Salary month must be in YYYY-MM format")
    private String month;

    public SalaryCalculationRequest() {
    }

    public SalaryCalculationRequest(Long employeeId, String month) {
        this.employeeId = employeeId;
        this.month = month;
    }

    public Long getEmployeeId() {
        return employeeId;
    }

    public void setEmployeeId(Long employeeId) {
        this.employeeId = employeeId;
    }

    public String getMonth() {
        return month;
    }

    public void setMonth(String month) {
        this.month = month;
    }
}
