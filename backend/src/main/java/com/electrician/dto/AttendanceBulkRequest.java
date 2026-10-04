package com.electrician.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;

public class AttendanceBulkRequest {

    @NotNull(message = "Attendance date is required")
    private LocalDate attendanceDate;

    private List<AttendanceDto> records;

    public AttendanceBulkRequest() {
    }

    public AttendanceBulkRequest(LocalDate attendanceDate, List<AttendanceDto> records) {
        this.attendanceDate = attendanceDate;
        this.records = records;
    }

    public LocalDate getAttendanceDate() {
        return attendanceDate;
    }

    public void setAttendanceDate(LocalDate attendanceDate) {
        this.attendanceDate = attendanceDate;
    }

    public List<AttendanceDto> getRecords() {
        return records;
    }

    public void setRecords(List<AttendanceDto> records) {
        this.records = records;
    }
}
