package com.electrician.service;

import com.electrician.dto.WorkLogEndRequest;
import com.electrician.dto.WorkLogStartRequest;
import com.electrician.entity.*;
import com.electrician.exception.BadRequestException;
import com.electrician.repository.AttendanceRepository;
import com.electrician.repository.EmployeeRepository;
import com.electrician.repository.WorkLogRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class WorkLogAndAttendanceBusinessLogicTest {

    @Mock
    private WorkLogRepository workLogRepository;

    @Mock
    private EmployeeRepository employeeRepository;

    @Mock
    private AttendanceRepository attendanceRepository;

    @Mock
    private AttendanceService attendanceService;

    @InjectMocks
    private WorkLogService workLogService;

    private Employee employee;

    @BeforeEach
    void setUp() {
        employee = new Employee("EMP001", "Kumar", "+91 9876543210", "kumar@test.com", "Coimbatore",
                LocalDate.of(2024, 1, 1), BigDecimal.valueOf(700.00), null, EmployeeStatus.ACTIVE);
        employee.setId(1L);
    }

    @Test
    @DisplayName("Should prevent employee from starting second work session while already WORKING")
    void testPreventDuplicateActiveWorkSession() {
        when(employeeRepository.findById(1L)).thenReturn(Optional.of(employee));

        WorkLog activeSession = new WorkLog(1L, LocalDate.now(), LocalDateTime.now(), 11.0168, 76.9558, null);
        activeSession.setStatus(WorkStatus.WORKING);

        when(workLogRepository.findFirstByEmployeeIdAndStatusOrderByStartTimeDesc(1L, WorkStatus.WORKING))
                .thenReturn(Optional.of(activeSession));

        WorkLogStartRequest request = new WorkLogStartRequest();
        request.setLatitude(11.0168);
        request.setLongitude(76.9558);

        BadRequestException ex = assertThrows(BadRequestException.class, () -> {
            workLogService.startWork(1L, request);
        });

        assertTrue(ex.getMessage().contains("already working"));
        verify(workLogRepository, never()).save(any(WorkLog.class));
    }

    @Test
    @DisplayName("Should successfully record start work with GPS coordinates and auto-mark attendance")
    void testStartWorkSuccess() {
        when(employeeRepository.findById(1L)).thenReturn(Optional.of(employee));
        when(workLogRepository.findFirstByEmployeeIdAndStatusOrderByStartTimeDesc(1L, WorkStatus.WORKING))
                .thenReturn(Optional.empty());
        when(attendanceRepository.findByEmployeeIdAndAttendanceDate(eq(1L), any(LocalDate.class))).thenReturn(Optional.empty());

        WorkLog savedLog = new WorkLog(1L, LocalDate.now(), LocalDateTime.now(), 11.0168, 76.9558, "Start job");
        savedLog.setId(10L);
        when(workLogRepository.save(any(WorkLog.class))).thenReturn(savedLog);

        WorkLogStartRequest request = new WorkLogStartRequest();
        request.setLatitude(11.0168);
        request.setLongitude(76.9558);
        request.setNotes("Start job");

        var result = workLogService.startWork(1L, request);

        assertNotNull(result);
        assertEquals(WorkStatus.WORKING, result.getStatus());
        assertEquals(11.0168, result.getStartLatitude());
        assertEquals(76.9558, result.getStartLongitude());
        verify(workLogRepository).save(any(WorkLog.class));
        verify(attendanceService).saveOrUpdateAttendance(any());
    }

    @Test
    @DisplayName("Should end work session and update status to COMPLETED with end GPS coordinates")
    void testEndWorkSuccess() {
        when(employeeRepository.findById(1L)).thenReturn(Optional.of(employee));

        WorkLog activeLog = new WorkLog(1L, LocalDate.now(), LocalDateTime.now().minusHours(8), 11.0168, 76.9558, "Job");
        activeLog.setId(15L);
        activeLog.setStatus(WorkStatus.WORKING);

        when(workLogRepository.findFirstByEmployeeIdAndStatusOrderByStartTimeDesc(1L, WorkStatus.WORKING))
                .thenReturn(Optional.of(activeLog));
        when(workLogRepository.save(any(WorkLog.class))).thenAnswer(invocation -> invocation.getArgument(0));

        WorkLogEndRequest endRequest = new WorkLogEndRequest();
        endRequest.setLatitude(11.0180);
        endRequest.setLongitude(76.9570);
        endRequest.setShiftsWorked(BigDecimal.valueOf(2.0));
        endRequest.setNotes("Finished 2 shifts");

        var result = workLogService.endWork(1L, endRequest);

        assertEquals(WorkStatus.COMPLETED, result.getStatus());
        assertNotNull(result.getEndTime());
        assertEquals(11.0180, result.getEndLatitude());
        assertEquals(76.9570, result.getEndLongitude());
    }
}
