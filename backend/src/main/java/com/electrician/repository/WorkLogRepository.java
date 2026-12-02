package com.electrician.repository;

import com.electrician.entity.WorkLog;
import com.electrician.entity.WorkStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface WorkLogRepository extends JpaRepository<WorkLog, Long> {

    List<WorkLog> findByEmployeeIdAndStatus(Long employeeId, WorkStatus status);

    Optional<WorkLog> findFirstByEmployeeIdAndStatusOrderByStartTimeDesc(Long employeeId, WorkStatus status);

    List<WorkLog> findByWorkDateOrderByStartTimeDesc(LocalDate workDate);

    List<WorkLog> findByWorkDateBetweenOrderByStartTimeDesc(LocalDate startDate, LocalDate endDate);

    List<WorkLog> findByEmployeeIdOrderByStartTimeDesc(Long employeeId);

    void deleteByEmployeeId(Long employeeId);

    List<WorkLog> findByEmployeeIdAndWorkDateOrderByStartTimeDesc(Long employeeId, LocalDate workDate);

    long countByWorkDateAndStatus(LocalDate date, WorkStatus status);

    @Query("SELECT COUNT(DISTINCT w.employeeId) FROM WorkLog w WHERE w.workDate = :date AND w.status = 'WORKING'")
    long countCurrentlyWorkingEmployees(@Param("date") LocalDate date);

    @Query("SELECT w FROM WorkLog w ORDER BY w.startTime DESC")
    List<WorkLog> findRecentWorkLogs();
}
