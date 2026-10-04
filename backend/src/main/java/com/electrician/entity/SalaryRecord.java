package com.electrician.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "salary_records",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_employee_salary_month", columnNames = {"employee_id", "salary_month"})
    },
    indexes = {
        @Index(name = "idx_salary_month", columnList = "salary_month"),
        @Index(name = "idx_salary_emp_month", columnList = "employee_id, salary_month"),
        @Index(name = "idx_salary_payment_status", columnList = "payment_status")
    }
)
public class SalaryRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "employee_id", nullable = false)
    private Long employeeId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "employee_id", insertable = false, updatable = false)
    private Employee employee;

    @Column(name = "salary_month", nullable = false, length = 7) // Format: YYYY-MM
    private String salaryMonth;

    @Column(name = "total_shifts", nullable = false, precision = 6, scale = 1)
    private BigDecimal totalShifts = BigDecimal.ZERO;

    @Column(name = "salary_per_shift", nullable = false, precision = 10, scale = 2)
    private BigDecimal salaryPerShift = BigDecimal.ZERO;

    @Column(name = "shift_salary", nullable = false, precision = 12, scale = 2)
    private BigDecimal shiftSalary = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal overtime = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal bonus = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal advance = BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal deduction = BigDecimal.ZERO;

    @Column(name = "final_salary", nullable = false, precision = 12, scale = 2)
    private BigDecimal finalSalary = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_status", nullable = false, length = 20)
    private PaymentStatus paymentStatus = PaymentStatus.PENDING;

    @Column(name = "payment_date")
    private LocalDate paymentDate;

    @Column(length = 500)
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public SalaryRecord() {
    }

    public SalaryRecord(Long employeeId, String salaryMonth, BigDecimal totalShifts, BigDecimal salaryPerShift) {
        this.employeeId = employeeId;
        this.salaryMonth = salaryMonth;
        this.totalShifts = totalShifts != null ? totalShifts : BigDecimal.ZERO;
        this.salaryPerShift = salaryPerShift != null ? salaryPerShift : BigDecimal.ZERO;
        this.overtime = BigDecimal.ZERO;
        this.bonus = BigDecimal.ZERO;
        this.advance = BigDecimal.ZERO;
        this.deduction = BigDecimal.ZERO;
        this.paymentStatus = PaymentStatus.PENDING;
        calculateSalary();
    }

    public void calculateSalary() {
        if (this.totalShifts == null) this.totalShifts = BigDecimal.ZERO;
        if (this.salaryPerShift == null) this.salaryPerShift = BigDecimal.ZERO;
        if (this.overtime == null) this.overtime = BigDecimal.ZERO;
        if (this.bonus == null) this.bonus = BigDecimal.ZERO;
        if (this.advance == null) this.advance = BigDecimal.ZERO;
        if (this.deduction == null) this.deduction = BigDecimal.ZERO;

        this.shiftSalary = this.totalShifts.multiply(this.salaryPerShift);
        BigDecimal net = this.shiftSalary
                .add(this.overtime)
                .add(this.bonus)
                .subtract(this.advance)
                .subtract(this.deduction);

        // Do not allow negative salary unless explicitly set
        if (net.compareTo(BigDecimal.ZERO) < 0) {
            this.finalSalary = BigDecimal.ZERO;
        } else {
            this.finalSalary = net;
        }
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        calculateSalary();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
        calculateSalary();
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getEmployeeId() {
        return employeeId;
    }

    public void setEmployeeId(Long employeeId) {
        this.employeeId = employeeId;
    }

    public Employee getEmployee() {
        return employee;
    }

    public void setEmployee(Employee employee) {
        this.employee = employee;
    }

    public String getSalaryMonth() {
        return salaryMonth;
    }

    public void setSalaryMonth(String salaryMonth) {
        this.salaryMonth = salaryMonth;
    }

    public BigDecimal getTotalShifts() {
        return totalShifts;
    }

    public void setTotalShifts(BigDecimal totalShifts) {
        this.totalShifts = totalShifts;
    }

    public BigDecimal getSalaryPerShift() {
        return salaryPerShift;
    }

    public void setSalaryPerShift(BigDecimal salaryPerShift) {
        this.salaryPerShift = salaryPerShift;
    }

    public BigDecimal getShiftSalary() {
        return shiftSalary;
    }

    public void setShiftSalary(BigDecimal shiftSalary) {
        this.shiftSalary = shiftSalary;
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

    public BigDecimal getFinalSalary() {
        return finalSalary;
    }

    public void setFinalSalary(BigDecimal finalSalary) {
        this.finalSalary = finalSalary;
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

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
