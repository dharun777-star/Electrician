package com.electrician.dto;

import com.electrician.entity.PaymentStatus;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;
import java.time.LocalDate;

public class SalaryUpdateRequest {

    @PositiveOrZero(message = "Overtime cannot be negative")
    private BigDecimal overtime;

    @PositiveOrZero(message = "Bonus cannot be negative")
    private BigDecimal bonus;

    @PositiveOrZero(message = "Advance cannot be negative")
    private BigDecimal advance;

    @PositiveOrZero(message = "Deduction cannot be negative")
    private BigDecimal deduction;

    private PaymentStatus paymentStatus;
    private LocalDate paymentDate;
    private String notes;

    public SalaryUpdateRequest() {
    }

    public BigDecimal getOvertime() {
        return overtime;
    }

    public void setOvertime(BigDecimal overtime) {
        this.overtime = overtime;
    }

    public BigDecimal getBonus() {
        return bonus;
    }

    public void setBonus(BigDecimal bonus) {
        this.bonus = bonus;
    }

    public BigDecimal getAdvance() {
        return advance;
    }

    public void setAdvance(BigDecimal advance) {
        this.advance = advance;
    }

    public BigDecimal getDeduction() {
        return deduction;
    }

    public void setDeduction(BigDecimal deduction) {
        this.deduction = deduction;
    }

    public PaymentStatus getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(PaymentStatus paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public LocalDate getPaymentDate() {
        return paymentDate;
    }

    public void setPaymentDate(LocalDate paymentDate) {
        this.paymentDate = paymentDate;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
