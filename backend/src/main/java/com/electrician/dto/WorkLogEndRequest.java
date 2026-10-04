package com.electrician.dto;

import java.math.BigDecimal;

public class WorkLogEndRequest {
    private Long workLogId;
    private Long employeeId;
    private Double latitude;
    private Double longitude;
    private BigDecimal shiftsWorked; // Optional: user can enter shifts worked today
    private String notes;

    public WorkLogEndRequest() {
    }

    public Long getWorkLogId() {
        return workLogId;
    }

    public void setWorkLogId(Long workLogId) {
        this.workLogId = workLogId;
    }

    public Long getEmployeeId() {
        return employeeId;
    }

    public void setEmployeeId(Long employeeId) {
        this.employeeId = employeeId;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public BigDecimal getShiftsWorked() {
        return shiftsWorked;
    }

    public void setShiftsWorked(BigDecimal shiftsWorked) {
        this.shiftsWorked = shiftsWorked;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
