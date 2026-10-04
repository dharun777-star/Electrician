package com.electrician.controller;

import com.electrician.dto.WorkLogDto;
import com.electrician.dto.WorkLogEndRequest;
import com.electrician.dto.WorkLogManualRequest;
import com.electrician.dto.WorkLogStartRequest;
import com.electrician.exception.BadRequestException;
import com.electrician.security.UserPrincipal;
import com.electrician.service.WorkLogService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/work-logs")
public class WorkLogController {

    private final WorkLogService workLogService;

    public WorkLogController(WorkLogService workLogService) {
        this.workLogService = workLogService;
    }

    @PostMapping("/start")
    public ResponseEntity<WorkLogDto> startWork(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestBody WorkLogStartRequest request) {
        Long employeeId = request.getEmployeeId();
        // If employee role, force employeeId to own ID
        if (userPrincipal.getEmployeeId() != null) {
            employeeId = userPrincipal.getEmployeeId();
        } else if (employeeId == null) {
            throw new BadRequestException("Employee ID is required to start work session");
        }

        return ResponseEntity.ok(workLogService.startWork(employeeId, request));
    }

    @PostMapping("/end")
    public ResponseEntity<WorkLogDto> endWork(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestBody WorkLogEndRequest request) {
        Long employeeId = request.getEmployeeId();
        if (userPrincipal.getEmployeeId() != null) {
            employeeId = userPrincipal.getEmployeeId();
        } else if (employeeId == null) {
            throw new BadRequestException("Employee ID is required to end work session");
        }

        return ResponseEntity.ok(workLogService.endWork(employeeId, request));
    }

    @GetMapping("/active")
    public ResponseEntity<WorkLogDto> getActiveSession(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam(required = false) Long employeeId) {
        Long targetId = userPrincipal.getEmployeeId() != null ? userPrincipal.getEmployeeId() : employeeId;
        if (targetId == null) {
            return ResponseEntity.ok(null);
        }

        return ResponseEntity.ok(workLogService.getActiveSession(targetId).orElse(null));
    }

    @GetMapping("/my-history")
    public ResponseEntity<List<WorkLogDto>> getMyWorkHistory(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        if (userPrincipal.getEmployeeId() == null) {
            throw new BadRequestException("Current user is not associated with an employee profile");
        }
        return ResponseEntity.ok(workLogService.getWorkHistory(userPrincipal.getEmployeeId(), startDate, endDate));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<WorkLogDto>> getAllWorkLogs(
            @RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(workLogService.getWorkHistory(employeeId, startDate, endDate));
    }

    @PostMapping("/manual")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<WorkLogDto> createManualWorkLog(@RequestBody WorkLogManualRequest request) {
        return ResponseEntity.ok(workLogService.createManualWorkLog(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<WorkLogDto> updateWorkLog(
            @PathVariable Long id,
            @RequestBody WorkLogManualRequest request) {
        return ResponseEntity.ok(workLogService.updateWorkLog(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteWorkLog(@PathVariable Long id) {
        workLogService.deleteWorkLog(id);
        return ResponseEntity.noContent().build();
    }
}
