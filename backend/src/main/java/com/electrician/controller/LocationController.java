package com.electrician.controller;

import com.electrician.dto.WorkLogDto;
import com.electrician.service.WorkLogService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/locations")
public class LocationController {

    private final WorkLogService workLogService;

    public LocationController(WorkLogService workLogService) {
        this.workLogService = workLogService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<WorkLogDto>> getEmployeeLocations(
            @RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        LocalDate start = startDate != null ? startDate : date;
        LocalDate end = endDate != null ? endDate : date;

        return ResponseEntity.ok(workLogService.getWorkHistory(employeeId, start, end));
    }
}
