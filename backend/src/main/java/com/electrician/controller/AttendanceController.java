package com.electrician.controller;

import com.electrician.dto.AttendanceBulkRequest;
import com.electrician.dto.AttendanceDto;
import com.electrician.exception.BadRequestException;
import com.electrician.security.UserPrincipal;
import com.electrician.service.AttendanceService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AttendanceDto>> getAttendanceForDate(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(attendanceService.getAttendanceForDate(date));
    }

    @GetMapping("/history")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AttendanceDto>> getAttendanceHistory(
            @RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(attendanceService.getAttendanceHistory(employeeId, startDate, endDate));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AttendanceDto> saveAttendance(@Valid @RequestBody AttendanceDto dto) {
        return ResponseEntity.ok(attendanceService.saveOrUpdateAttendance(dto));
    }

    @PostMapping("/bulk")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AttendanceDto>> saveBulkAttendance(@Valid @RequestBody AttendanceBulkRequest request) {
        return ResponseEntity.ok(attendanceService.saveBulkAttendance(request));
    }

    // Employee self-attendance history with data isolation
    @GetMapping("/me")
    public ResponseEntity<List<AttendanceDto>> getMyAttendance(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        if (userPrincipal.getEmployeeId() == null) {
            throw new BadRequestException("Current user is not associated with an employee profile");
        }
        return ResponseEntity.ok(attendanceService.getAttendanceHistory(userPrincipal.getEmployeeId(), startDate, endDate));
    }

    // Get today's attendance for the logged in employee
    @GetMapping("/me/today")
    public ResponseEntity<AttendanceDto> getMyTodayAttendance(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal.getEmployeeId() == null) {
            throw new BadRequestException("Current user is not associated with an employee profile");
        }
        return ResponseEntity.ok(attendanceService.getEmployeeTodayAttendance(userPrincipal.getEmployeeId()));
    }

    // Get monthly/range summary for employee (counts of present, absent, half day, leave, total shifts)
    @GetMapping("/summary")
    public ResponseEntity<java.util.Map<String, Object>> getAttendanceSummary(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        Long targetEmployeeId = employeeId;
        // Non-admin can only view their own summary
        if (!userPrincipal.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"))) {
            targetEmployeeId = userPrincipal.getEmployeeId();
        }
        return ResponseEntity.ok(attendanceService.getAttendanceSummary(targetEmployeeId, startDate, endDate));
    }

    @PostMapping("/mark-self")
    public ResponseEntity<AttendanceDto> markSelfAttendance(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody AttendanceDto dto) {
        if (userPrincipal.getEmployeeId() == null) {
            throw new BadRequestException("Current user is not associated with an employee profile");
        }
        dto.setEmployeeId(userPrincipal.getEmployeeId());
        return ResponseEntity.ok(attendanceService.saveOrUpdateAttendance(dto));
    }
}
