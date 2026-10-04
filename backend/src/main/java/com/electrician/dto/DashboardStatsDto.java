package com.electrician.dto;

import java.math.BigDecimal;
import java.util.List;

public class DashboardStatsDto {
    private long totalEmployees;
    private long activeEmployees;
    private long presentToday;
    private long absentToday;
    private long halfDayToday;
    private long leaveToday;
    private long currentlyWorking;
    private long completedWorkToday;
    private BigDecimal totalShiftsToday;
    private BigDecimal currentMonthSalary;
    private BigDecimal pendingSalary;

    private String currentDate;
    private String currentDay;
    private String businessName;
    private String ownerName;

    private List<AttendanceDto> todayAttendanceList;
    private List<ActivityLogDto> recentActivities;

    public DashboardStatsDto() {
    }

    public long getTotalEmployees() {
        return totalEmployees;
    }

    public void setTotalEmployees(long totalEmployees) {
        this.totalEmployees = totalEmployees;
    }

    public long getActiveEmployees() {
        return activeEmployees;
    }

    public void setActiveEmployees(long activeEmployees) {
        this.activeEmployees = activeEmployees;
    }

    public long getPresentToday() {
        return presentToday;
    }

    public void setPresentToday(long presentToday) {
        this.presentToday = presentToday;
    }

    public long getAbsentToday() {
        return absentToday;
    }

    public void setAbsentToday(long absentToday) {
        this.absentToday = absentToday;
    }

    public long getHalfDayToday() {
        return halfDayToday;
    }

    public void setHalfDayToday(long halfDayToday) {
        this.halfDayToday = halfDayToday;
    }

    public long getLeaveToday() {
        return leaveToday;
    }

    public void setLeaveToday(long leaveToday) {
        this.leaveToday = leaveToday;
    }

    public long getCurrentlyWorking() {
        return currentlyWorking;
    }

    public void setCurrentlyWorking(long currentlyWorking) {
        this.currentlyWorking = currentlyWorking;
    }

    public long getCompletedWorkToday() {
        return completedWorkToday;
    }

    public void setCompletedWorkToday(long completedWorkToday) {
        this.completedWorkToday = completedWorkToday;
    }

    public BigDecimal getTotalShiftsToday() {
        return totalShiftsToday;
    }

    public void setTotalShiftsToday(BigDecimal totalShiftsToday) {
        this.totalShiftsToday = totalShiftsToday;
    }

    public BigDecimal getCurrentMonthSalary() {
        return currentMonthSalary;
    }

    public void setCurrentMonthSalary(BigDecimal currentMonthSalary) {
        this.currentMonthSalary = currentMonthSalary;
    }

    public BigDecimal getPendingSalary() {
        return pendingSalary;
    }

    public void setPendingSalary(BigDecimal pendingSalary) {
        this.pendingSalary = pendingSalary;
    }

    public String getCurrentDate() {
        return currentDate;
    }

    public void setCurrentDate(String currentDate) {
        this.currentDate = currentDate;
    }

    public String getCurrentDay() {
        return currentDay;
    }

    public void setCurrentDay(String currentDay) {
        this.currentDay = currentDay;
    }

    public String getBusinessName() {
        return businessName;
    }

    public void setBusinessName(String businessName) {
        this.businessName = businessName;
    }

    public String getOwnerName() {
        return ownerName;
    }

    public void setOwnerName(String ownerName) {
        this.ownerName = ownerName;
    }

    public List<AttendanceDto> getTodayAttendanceList() {
        return todayAttendanceList;
    }

    public void setTodayAttendanceList(List<AttendanceDto> todayAttendanceList) {
        this.todayAttendanceList = todayAttendanceList;
    }

    public List<ActivityLogDto> getRecentActivities() {
        return recentActivities;
    }

    public void setRecentActivities(List<ActivityLogDto> recentActivities) {
        this.recentActivities = recentActivities;
    }
}
