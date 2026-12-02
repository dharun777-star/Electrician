package com.electrician.repository;

import com.electrician.entity.WeeklySalaryRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface WeeklySalaryRecordRepository extends JpaRepository<WeeklySalaryRecord, Long> {

    Optional<WeeklySalaryRecord> findByEmployeeIdAndWeekStartDate(Long employeeId, LocalDate weekStartDate);

    List<WeeklySalaryRecord> findByWeekStartDate(LocalDate weekStartDate);

    void deleteByEmployeeId(Long employeeId);
}
