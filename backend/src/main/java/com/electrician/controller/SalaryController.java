package com.electrician.controller;

import com.electrician.dto.SalaryCalculationRequest;
import com.electrician.dto.SalaryRecordDto;
import com.electrician.dto.SalaryUpdateRequest;
import com.electrician.dto.WeeklyEmployeeSalaryDto;
import com.electrician.dto.WeeklySalaryUpdateRequest;
import com.electrician.exception.BadRequestException;
import com.electrician.security.UserPrincipal;
import com.electrician.service.SalaryService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/salary")
public class SalaryController {

    private final SalaryService salaryService;

    public SalaryController(SalaryService salaryService) {
        this.salaryService = salaryService;
    }

    @PostMapping("/calculate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<SalaryRecordDto>> calculateSalary(@Valid @RequestBody SalaryCalculationRequest request) {
        return ResponseEntity.ok(salaryService.calculateSalaryForMonth(request));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<SalaryRecordDto>> getSalaryRecords(@RequestParam(required = false) String month) {
        return ResponseEntity.ok(salaryService.getSalaryRecordsForMonth(month));
    }

    @GetMapping("/weekly")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<com.electrician.dto.WeeklySalarySummaryDto> getWeeklySalarySummary(
            @RequestParam(required = false) @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) java.time.LocalDate date,
            @RequestParam(required = false) @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) java.time.LocalDate startDate,
            @RequestParam(required = false) @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) java.time.LocalDate endDate) {
        return ResponseEntity.ok(salaryService.getWeeklySalarySummary(date, startDate, endDate));
    }

    @PutMapping("/weekly")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<WeeklyEmployeeSalaryDto> updateWeeklySalary(
            @Valid @RequestBody WeeklySalaryUpdateRequest request) {
        return ResponseEntity.ok(salaryService.updateWeeklySalary(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SalaryRecordDto> updateSalaryRecord(
            @PathVariable Long id,
            @Valid @RequestBody SalaryUpdateRequest request) {
        return ResponseEntity.ok(salaryService.updateSalaryRecord(id, request));
    }

    // Employee self-salary view with strict data isolation
    @GetMapping("/me")
    public ResponseEntity<SalaryRecordDto> getMySalary(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam(required = false) String month) {
        if (userPrincipal.getEmployeeId() == null) {
            throw new BadRequestException("Current user is not associated with an employee profile");
        }
        return ResponseEntity.ok(salaryService.getEmployeeSalaryForMonth(userPrincipal.getEmployeeId(), month).orElse(null));
    }

    @GetMapping("/my-history")
    public ResponseEntity<List<SalaryRecordDto>> getMySalaryHistory(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal.getEmployeeId() == null) {
            throw new BadRequestException("Current user is not associated with an employee profile");
        }
        return ResponseEntity.ok(salaryService.getEmployeeSalaryHistory(userPrincipal.getEmployeeId()));
    }
}
