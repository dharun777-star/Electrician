package com.electrician.dto;

import com.electrician.entity.AttendanceStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;

public class AttendanceDto {
    private Long id;

    @NotNull(message = "Employee ID is required")
    private Long employeeId;

    private String employeeName;
    private String employeeCode;
    private String employeePhone;

    @NotNull(message = "Attendance date is required")
    private LocalDate attendanceDate;

    private String dayOfWeek;

    @NotNull(message = "Status is required")
    private AttendanceStatus status;

    @NotNull(message = "Number of shifts is required")
    @PositiveOrZero(message = "Number of shifts cannot be negative")
    private BigDecimal numberOfShifts;

    @com.fasterxml.jackson.databind.annotation.JsonDeserialize(using = FlexibleLocalTimeDeserializer.class)
    @com.fasterxml.jackson.annotation.JsonFormat(shape = com.fasterxml.jackson.annotation.JsonFormat.Shape.STRING, pattern = "HH:mm")
    private LocalTime workStartTime;

    @com.fasterxml.jackson.databind.annotation.JsonDeserialize(using = FlexibleLocalTimeDeserializer.class)
    @com.fasterxml.jackson.annotation.JsonFormat(shape = com.fasterxml.jackson.annotation.JsonFormat.Shape.STRING, pattern = "HH:mm")
    private LocalTime workEndTime;

    private String formattedWorkStartTime;
    private String formattedWorkEndTime;

    private String notes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("hh:mm a");

    public static class FlexibleLocalTimeDeserializer extends com.fasterxml.jackson.databind.JsonDeserializer<LocalTime> {
        private static final DateTimeFormatter HH_MM = DateTimeFormatter.ofPattern("HH:mm");
        private static final DateTimeFormatter HH_MM_SS = DateTimeFormatter.ofPattern("HH:mm:ss");

        @Override
        public LocalTime deserialize(com.fasterxml.jackson.core.JsonParser p, com.fasterxml.jackson.databind.DeserializationContext ctxt)
                throws java.io.IOException {
            String value = p.getText();
            if (value == null || value.trim().isEmpty() || "null".equalsIgnoreCase(value.trim())) {
                return null;
            }
            value = value.trim();
            try {
                if (value.length() == 5) {
                    return LocalTime.parse(value, HH_MM);
                } else if (value.length() == 8) {
                    return LocalTime.parse(value, HH_MM_SS);
                }
                return LocalTime.parse(value);
            } catch (Exception e) {
                return null;
            }
        }
    }

    public AttendanceDto() {
    }

    public AttendanceDto(Long id, Long employeeId, String employeeName, String employeeCode, String employeePhone,
                         LocalDate attendanceDate, String dayOfWeek, AttendanceStatus status, BigDecimal numberOfShifts,
                         LocalTime workStartTime, LocalTime workEndTime, String notes,
                         LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.id = id;
        this.employeeId = employeeId;
        this.employeeName = employeeName;
        this.employeeCode = employeeCode;
        this.employeePhone = employeePhone;
        this.attendanceDate = attendanceDate;
        this.dayOfWeek = dayOfWeek != null ? dayOfWeek : (attendanceDate != null ? attendanceDate.getDayOfWeek().getDisplayName(java.time.format.TextStyle.FULL, java.util.Locale.ENGLISH) : null);
        this.status = status;
        this.numberOfShifts = numberOfShifts;
        this.workStartTime = workStartTime;
        this.workEndTime = workEndTime;
        this.formattedWorkStartTime = workStartTime != null ? workStartTime.format(TIME_FMT) : null;
        this.formattedWorkEndTime = workEndTime != null ? workEndTime.format(TIME_FMT) : null;
        this.notes = notes;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    // Convenience constructor for backwards compatibility
    public AttendanceDto(Long id, Long employeeId, String employeeName, String employeeCode,
                         LocalDate attendanceDate, AttendanceStatus status, BigDecimal numberOfShifts, String notes) {
        this(id, employeeId, employeeName, employeeCode, null, attendanceDate, null, status, numberOfShifts, null, null, notes, null, null);
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public LocalDate getAttendanceDate() {
        return attendanceDate;
    }

    public void setAttendanceDate(LocalDate attendanceDate) {
        this.attendanceDate = attendanceDate;
        if (attendanceDate != null && this.dayOfWeek == null) {
            this.dayOfWeek = attendanceDate.getDayOfWeek().getDisplayName(java.time.format.TextStyle.FULL, java.util.Locale.ENGLISH);
        }
    }

    public String getDayOfWeek() {
        return dayOfWeek;
    }

    public void setDayOfWeek(String dayOfWeek) {
        this.dayOfWeek = dayOfWeek;
    }

    public AttendanceStatus getStatus() {
        return status;
    }

    public void setStatus(AttendanceStatus status) {
        this.status = status;
    }

    public BigDecimal getNumberOfShifts() {
        return numberOfShifts;
    }

    public void setNumberOfShifts(BigDecimal numberOfShifts) {
        this.numberOfShifts = numberOfShifts;
    }

    public LocalTime getWorkStartTime() {
        return workStartTime;
    }

    public void setWorkStartTime(LocalTime workStartTime) {
        this.workStartTime = workStartTime;
        this.formattedWorkStartTime = workStartTime != null ? workStartTime.format(TIME_FMT) : null;
    }

    public LocalTime getWorkEndTime() {
        return workEndTime;
    }

    public void setWorkEndTime(LocalTime workEndTime) {
        this.workEndTime = workEndTime;
        this.formattedWorkEndTime = workEndTime != null ? workEndTime.format(TIME_FMT) : null;
    }

    public String getFormattedWorkStartTime() {
        return formattedWorkStartTime;
    }

    public void setFormattedWorkStartTime(String formattedWorkStartTime) {
        this.formattedWorkStartTime = formattedWorkStartTime;
    }

    public String getFormattedWorkEndTime() {
        return formattedWorkEndTime;
    }

    public void setFormattedWorkEndTime(String formattedWorkEndTime) {
        this.formattedWorkEndTime = formattedWorkEndTime;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
