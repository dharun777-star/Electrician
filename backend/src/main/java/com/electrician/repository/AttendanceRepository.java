package com.electrician.repository;

import com.electrician.entity.Attendance;
import com.electrician.entity.AttendanceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    Optional<Attendance> findByEmployeeIdAndAttendanceDate(Long employeeId, LocalDate attendanceDate);

    boolean existsByEmployeeIdAndAttendanceDate(Long employeeId, LocalDate attendanceDate);

    List<Attendance> findByAttendanceDate(LocalDate attendanceDate);

    List<Attendance> findByAttendanceDateBetweenOrderByAttendanceDateDesc(LocalDate startDate, LocalDate endDate);

    List<Attendance> findByEmployeeIdAndAttendanceDateBetweenOrderByAttendanceDateDesc(Long employeeId, LocalDate startDate, LocalDate endDate);

    List<Attendance> findByEmployeeIdOrderByAttendanceDateDesc(Long employeeId);

    void deleteByEmployeeId(Long employeeId);

    long countByAttendanceDateAndStatus(LocalDate date, AttendanceStatus status);

    @Query("SELECT COALESCE(SUM(a.numberOfShifts), 0) FROM Attendance a WHERE a.attendanceDate = :date AND a.status IN ('PRESENT', 'HALF_DAY')")
    BigDecimal sumShiftsByDate(@Param("date") LocalDate date);

    @Query("SELECT COALESCE(SUM(a.numberOfShifts), 0) FROM Attendance a WHERE a.employeeId = :employeeId AND a.attendanceDate BETWEEN :startDate AND :endDate AND a.status IN ('PRESENT', 'HALF_DAY')")
    BigDecimal sumShiftsForEmployeeInMonth(@Param("employeeId") Long employeeId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
}
