package com.electrician.dto;

public class PhoneTrackingDto {
    private boolean found;
    private String message;
    private Long employeeId;
    private String employeeName;
    private String employeeCode;
    private String employeePhone;
    private String employeeStatus;
    private Double salaryPerShift;
    private String employeeAddress;
    private WorkLogDto latestWorkLog;
    private String googleMapsUrl;
    private boolean hasGps;

    public PhoneTrackingDto() {
    }

    public boolean isFound() {
        return found;
    }

    public void setFound(boolean found) {
        this.found = found;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public Long getEmployeeId() {
        return employeeId;
    }

    public void setEmployeeId(Long employeeId) {
        this.employeeId = employeeId;
    }

    public String getEmployeeName() {
        return employeeName;
    }

    public void setEmployeeName(String employeeName) {
        this.employeeName = employeeName;
    }

    public String getEmployeeCode() {
        return employeeCode;
    }

    public void setEmployeeCode(String employeeCode) {
        this.employeeCode = employeeCode;
    }

    public String getEmployeePhone() {
        return employeePhone;
    }

    public void setEmployeePhone(String employeePhone) {
        this.employeePhone = employeePhone;
    }

    public String getEmployeeStatus() {
        return employeeStatus;
    }

    public void setEmployeeStatus(String employeeStatus) {
        this.employeeStatus = employeeStatus;
    }

    public Double getSalaryPerShift() {
        return salaryPerShift;
    }

    public void setSalaryPerShift(Double salaryPerShift) {
        this.salaryPerShift = salaryPerShift;
    }

    public String getEmployeeAddress() {
        return employeeAddress;
    }

    public void setEmployeeAddress(String employeeAddress) {
        this.employeeAddress = employeeAddress;
    }

    public WorkLogDto getLatestWorkLog() {
        return latestWorkLog;
    }

    public void setLatestWorkLog(WorkLogDto latestWorkLog) {
        this.latestWorkLog = latestWorkLog;
    }

    public String getGoogleMapsUrl() {
        return googleMapsUrl;
    }

    public void setGoogleMapsUrl(String googleMapsUrl) {
        this.googleMapsUrl = googleMapsUrl;
    }

    public boolean isHasGps() {
        return hasGps;
    }

    public void setHasGps(boolean hasGps) {
        this.hasGps = hasGps;
    }
}
