package com.electrician.dto;

import java.time.LocalDateTime;

public class ActivityLogDto {
    private String employeeName;
    private String activityType; // "Started Work", "Completed Work", "Marked Attendance"
    private String formattedTime; // "08:32 AM"
    private LocalDateTime timestamp;
    private String details;

    public ActivityLogDto() {
    }

    public ActivityLogDto(String employeeName, String activityType, String formattedTime, LocalDateTime timestamp, String details) {
        this.employeeName = employeeName;
        this.activityType = activityType;
        this.formattedTime = formattedTime;
        this.timestamp = timestamp;
        this.details = details;
    }

    public String getEmployeeName() {
        return employeeName;
    }

    public void setEmployeeName(String employeeName) {
        this.employeeName = employeeName;
    }

    public String getActivityType() {
        return activityType;
    }

    public void setActivityType(String activityType) {
        this.activityType = activityType;
    }

    public String getFormattedTime() {
        return formattedTime;
    }

    public void setFormattedTime(String formattedTime) {
        this.formattedTime = formattedTime;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }

    public String getDetails() {
        return details;
    }

    public void setDetails(String details) {
        this.details = details;
    }
}
