package com.electrician.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "attendance",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_employee_attendance_date", columnNames = {"employee_id", "attendance_date"})
    },
    indexes = {
        @Index(name = "idx_attendance_date", columnList = "attendance_date"),
        @Index(name = "idx_attendance_emp_date", columnList = "employee_id, attendance_date")
    }
)
public class Attendance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "employee_id", nullable = false)
    private Long employeeId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "employee_id", insertable = false, updatable = false)
    private Employee employee;

    @Column(name = "attendance_date", nullable = false)
    private LocalDate attendanceDate;

    @Column(name = "day_of_week", length = 30)
    private String dayOfWeek;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AttendanceStatus status = AttendanceStatus.PRESENT;

    @Column(name = "number_of_shifts", nullable = false, precision = 4, scale = 1)
    private BigDecimal numberOfShifts = BigDecimal.valueOf(1.0);

    @Column(name = "work_start_time")
    private java.time.LocalTime workStartTime;

    @Column(name = "work_end_time")
    private java.time.LocalTime workEndTime;

    @Column(length = 500)
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public Attendance() {
    }

    public Attendance(Long employeeId, LocalDate attendanceDate, AttendanceStatus status, BigDecimal numberOfShifts, String notes) {
        this.employeeId = employeeId;
        this.attendanceDate = attendanceDate;
        this.status = status != null ? status : AttendanceStatus.PRESENT;
        this.numberOfShifts = numberOfShifts != null ? numberOfShifts : BigDecimal.valueOf(1.0);
        this.notes = notes;
        if (attendanceDate != null) {
            this.dayOfWeek = attendanceDate.getDayOfWeek().getDisplayName(java.time.format.TextStyle.FULL, java.util.Locale.ENGLISH);
        }
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.numberOfShifts == null) {
            this.numberOfShifts = BigDecimal.valueOf(1.0);
        }
        if (this.attendanceDate != null && this.dayOfWeek == null) {
            this.dayOfWeek = this.attendanceDate.getDayOfWeek().getDisplayName(java.time.format.TextStyle.FULL, java.util.Locale.ENGLISH);
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
        if (this.attendanceDate != null && this.dayOfWeek == null) {
            this.dayOfWeek = this.attendanceDate.getDayOfWeek().getDisplayName(java.time.format.TextStyle.FULL, java.util.Locale.ENGLISH);
        }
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

    public Employee getEmployee() {
        return employee;
    }

    public void setEmployee(Employee employee) {
        this.employee = employee;
    }

    public LocalDate getAttendanceDate() {
        return attendanceDate;
    }

    public void setAttendanceDate(LocalDate attendanceDate) {
        this.attendanceDate = attendanceDate;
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

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public String getDayOfWeek() {
        return dayOfWeek;
    }

    public void setDayOfWeek(String dayOfWeek) {
        this.dayOfWeek = dayOfWeek;
    }

    public java.time.LocalTime getWorkStartTime() {
        return workStartTime;
    }

    public void setWorkStartTime(java.time.LocalTime workStartTime) {
        this.workStartTime = workStartTime;
    }

    public java.time.LocalTime getWorkEndTime() {
        return workEndTime;
    }

    public void setWorkEndTime(java.time.LocalTime workEndTime) {
        this.workEndTime = workEndTime;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
