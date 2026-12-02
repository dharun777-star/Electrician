package com.electrician.controller;

import com.electrician.dto.EmployeeDto;
import com.electrician.dto.UserProfileUpdateRequest;
import com.electrician.entity.EmployeeStatus;
import com.electrician.exception.BadRequestException;
import com.electrician.security.UserPrincipal;
import com.electrician.service.EmployeeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<EmployeeDto>> getAllEmployees(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) EmployeeStatus status) {
        return ResponseEntity.ok(employeeService.getAllEmployees(search, status));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EmployeeDto> getEmployeeById(@PathVariable Long id) {
        return ResponseEntity.ok(employeeService.getEmployeeById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EmployeeDto> createEmployee(@Valid @RequestBody EmployeeDto dto) {
        EmployeeDto created = employeeService.createEmployee(dto);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EmployeeDto> updateEmployee(@PathVariable Long id, @Valid @RequestBody EmployeeDto dto) {
        return ResponseEntity.ok(employeeService.updateEmployee(id, dto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deactivateEmployee(
            @PathVariable Long id,
            @RequestParam(defaultValue = "false") boolean permanent) {
        if (permanent) {
            employeeService.deleteEmployeePermanently(id);
        } else {
            employeeService.deactivateEmployee(id);
        }
        return ResponseEntity.noContent().build();
    }

    // Employee self-service endpoints with strict isolation
    @GetMapping("/me")
    public ResponseEntity<EmployeeDto> getMyProfile(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal.getEmployeeId() == null) {
            throw new BadRequestException("Current user is not associated with an employee profile");
        }
        return ResponseEntity.ok(employeeService.getEmployeeById(userPrincipal.getEmployeeId()));
    }

    @PutMapping("/me")
    public ResponseEntity<EmployeeDto> updateMyProfile(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody UserProfileUpdateRequest request) {
        if (userPrincipal.getEmployeeId() == null) {
            throw new BadRequestException("Current user is not associated with an employee profile");
        }
        return ResponseEntity.ok(employeeService.updateProfile(userPrincipal.getEmployeeId(), request));
    }
}
