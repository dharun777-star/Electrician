package com.electrician.service;

import com.electrician.entity.PaymentStatus;
import com.electrician.entity.SalaryRecord;
import com.electrician.entity.WeeklySalaryRecord;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

class SalaryCalculationTest {

    @Test
    @DisplayName("Should accurately calculate salary based on shifts and adjustments matching specification")
    void testStandardSalaryCalculation() {
        // Kumar: ₹700/shift, 25 shifts, Bonus 1000, Advance 2000, Deduction 500 => Final 16000
        BigDecimal salaryPerShift = BigDecimal.valueOf(700.00);
        BigDecimal totalShifts = BigDecimal.valueOf(25.0);

        SalaryRecord record = new SalaryRecord(1L, "2026-10", totalShifts, salaryPerShift);
        record.setBonus(BigDecimal.valueOf(1000.00));
        record.setAdvance(BigDecimal.valueOf(2000.00));
        record.setDeduction(BigDecimal.valueOf(500.00));
        record.setOvertime(BigDecimal.ZERO);

        record.calculateSalary();

        assertEquals(0, BigDecimal.valueOf(17500.00).compareTo(record.getShiftSalary()), "Shift salary must be 25 * 700 = 17500");
        assertEquals(0, BigDecimal.valueOf(16000.00).compareTo(record.getFinalSalary()), "Final salary must be 17500 + 1000 - 2000 - 500 = 16000");
        assertEquals(PaymentStatus.PENDING, record.getPaymentStatus());
    }

    @Test
    @DisplayName("Should include overtime when calculating final salary")
    void testSalaryWithOvertime() {
        SalaryRecord record = new SalaryRecord(2L, "2026-10", BigDecimal.valueOf(20.0), BigDecimal.valueOf(750.00));
        record.setOvertime(BigDecimal.valueOf(1500.00));
        record.setBonus(BigDecimal.valueOf(500.00));
        record.setAdvance(BigDecimal.ZERO);
        record.setDeduction(BigDecimal.ZERO);

        record.calculateSalary();

        // 20 * 750 = 15000 + 1500 + 500 = 17000
        assertEquals(0, BigDecimal.valueOf(15000.00).compareTo(record.getShiftSalary()));
        assertEquals(0, BigDecimal.valueOf(17000.00).compareTo(record.getFinalSalary()));
    }

    @Test
    @DisplayName("Should prevent negative salary if deductions and advances exceed shift earnings")
    void testNegativeSalaryPrevention() {
        SalaryRecord record = new SalaryRecord(3L, "2026-10", BigDecimal.valueOf(2.0), BigDecimal.valueOf(700.00));
        // Shift salary = 1400. Advance = 3000, Deduction = 1000. Net = 1400 - 4000 = -2600.
        record.setAdvance(BigDecimal.valueOf(3000.00));
        record.setDeduction(BigDecimal.valueOf(1000.00));

        record.calculateSalary();

        assertEquals(0, BigDecimal.valueOf(1400.00).compareTo(record.getShiftSalary()));
        assertEquals(0, BigDecimal.ZERO.compareTo(record.getFinalSalary()), "Final salary must floor at 0 rather than negative");
    }

    @Test
    @DisplayName("Should calculate monthly shifts for Kumar: 42 shifts * ₹700 = ₹29,400")
    void testKumarMonthlyShiftCalculation() {
        SalaryRecord record = new SalaryRecord(1L, "2026-10", BigDecimal.valueOf(42.0), BigDecimal.valueOf(700.00));
        record.calculateSalary();

        assertEquals(0, BigDecimal.valueOf(29400.00).compareTo(record.getShiftSalary()));
        assertEquals(0, BigDecimal.valueOf(29400.00).compareTo(record.getFinalSalary()));
    }

    @Test
    @DisplayName("Should accurately calculate weekly salary with adjustments and floor at zero")
    void testWeeklySalaryCalculation() {
        WeeklySalaryRecord weekly = new WeeklySalaryRecord(
                1L,
                LocalDate.of(2026, 11, 30),
                LocalDate.of(2026, 12, 5),
                BigDecimal.valueOf(6.0),
                BigDecimal.valueOf(700.00)
        );
        weekly.setOvertime(BigDecimal.valueOf(350.00));
        weekly.setBonus(BigDecimal.valueOf(200.00));
        weekly.setAdvance(BigDecimal.valueOf(500.00));
        weekly.setDeduction(BigDecimal.valueOf(100.00));
        weekly.calculateSalary();

        // 6 * 700 = 4200 + 350 + 200 - 500 - 100 = 4150
        assertEquals(0, BigDecimal.valueOf(4200.00).compareTo(weekly.getShiftSalary()));
        assertEquals(0, BigDecimal.valueOf(4150.00).compareTo(weekly.getFinalSalary()));
        assertEquals(PaymentStatus.PENDING, weekly.getPaymentStatus());
    }
}
