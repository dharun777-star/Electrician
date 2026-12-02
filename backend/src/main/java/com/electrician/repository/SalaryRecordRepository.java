package com.electrician.repository;

import com.electrician.entity.PaymentStatus;
import com.electrician.entity.SalaryRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface SalaryRecordRepository extends JpaRepository<SalaryRecord, Long> {

    Optional<SalaryRecord> findByEmployeeIdAndSalaryMonth(Long employeeId, String salaryMonth);

    List<SalaryRecord> findBySalaryMonth(String salaryMonth);

    List<SalaryRecord> findByEmployeeIdOrderBySalaryMonthDesc(Long employeeId);

    void deleteByEmployeeId(Long employeeId);

    @Query("SELECT COALESCE(SUM(s.finalSalary), 0) FROM SalaryRecord s WHERE s.salaryMonth = :month")
    BigDecimal sumFinalSalaryByMonth(@Param("month") String month);

    @Query("SELECT COALESCE(SUM(s.finalSalary), 0) FROM SalaryRecord s WHERE s.salaryMonth = :month AND s.paymentStatus = :status")
    BigDecimal sumSalaryByMonthAndStatus(@Param("month") String month, @Param("status") PaymentStatus status);

    @Query("SELECT COALESCE(SUM(s.finalSalary), 0) FROM SalaryRecord s WHERE s.paymentStatus = 'PENDING'")
    BigDecimal sumTotalPendingSalary();
}
