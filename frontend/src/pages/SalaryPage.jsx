import React, { useState, useEffect } from 'react';
import {
  Banknote,
  Calculator,
  Calendar,
  CheckCircle,
  Clock,
  Edit2,
  Printer,
  Plus,
  DollarSign,
  AlertCircle,
  QrCode,
  Phone,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Copy,
  Check,
  Send
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { salaryService } from '../services/salaryService';
import { employeeService } from '../services/employeeService';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { formatINR } from '../utils/currencyUtils';
import { getCurrentMonthString, formatDateIndian, getTodayDateString } from '../utils/dateUtils';
import { useToast } from '../hooks/useToast';
import { useBusinessProfile } from '../hooks/useBusinessProfile';

// Safe local YYYY-MM-DD formatter & parser without UTC shift bugs
function parseLocalDate(dateStr) {
  const str = dateStr || getTodayDateString();
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function formatLocalDateStr(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildUpiDetails(phone, name, amount, note) {
  let cleanPhone = (phone || '').replace(/[^0-9]/g, '');
  if (cleanPhone.length > 10 && cleanPhone.startsWith('91')) {
    cleanPhone = cleanPhone.slice(-10);
  }
  if (!cleanPhone) {
    return { upiId: '', upiPaymentUrl: '' };
  }
  const upiId = `${cleanPhone}@upi`;
  const amtStr = Number(amount || 0).toString();
  const upiPaymentUrl = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(name || 'Electrician')}&am=${amtStr}&cu=INR&tn=${encodeURIComponent(note || 'Salary')}`;
  return { upiId, upiPaymentUrl };
}

export default function SalaryPage() {
  const [salaryMode, setSalaryMode] = useState('WEEKLY'); // 'WEEKLY' (default) or 'MONTHLY'
  const [selectedWeekDate, setSelectedWeekDate] = useState(getTodayDateString());
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthString());
  const { profile } = useBusinessProfile();
  
  // Weekly Data state
  const [weeklySummary, setWeeklySummary] = useState(null);
  const [weeklyEmployees, setWeeklyEmployees] = useState([]);

  // Monthly Data state
  const [salaryRecords, setSalaryRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);

  // Edit / Adjust Modal (Monthly)
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [editForm, setEditForm] = useState({
    overtime: 0,
    bonus: 0,
    advance: 0,
    deduction: 0,
    paymentStatus: 'PENDING',
    paymentDate: '',
    notes: ''
  });
  const [savingEdit, setSavingEdit] = useState(false);

  // GPay Online Transaction Modal
  const [gpayModalOpen, setGpayModalOpen] = useState(false);
  const [gpayRecord, setGpayRecord] = useState(null);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  // Payslip Modal
  const [payslipModalOpen, setPayslipModalOpen] = useState(false);
  const [payslipRecord, setPayslipRecord] = useState(null);

  const toast = useToast();

  // Load Weekly Salary Summary
  const fetchWeeklySalary = async () => {
    setLoading(true);
    try {
      const data = await salaryService.getWeeklySalary({ date: selectedWeekDate });
      setWeeklySummary(data);
      setWeeklyEmployees(data?.employees || []);
    } catch (err) {
      console.error('Failed to load weekly salary:', err);
      toast.error('Failed to load weekly salary data: ' + (err.message || 'Server error'));
    } finally {
      setLoading(false);
    }
  };

  // Load Monthly Salary records
  const fetchMonthlySalary = async () => {
    setLoading(true);
    try {
      const data = await salaryService.getRecords(selectedMonth);
      setSalaryRecords(data || []);
    } catch (err) {
      toast.error('Failed to load salary records for ' + selectedMonth);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (salaryMode === 'WEEKLY') {
      fetchWeeklySalary();
    } else {
      fetchMonthlySalary();
    }
    employeeService.getAll().then(res => setEmployees(res || []));
  }, [salaryMode, selectedWeekDate, selectedMonth]);

  // Week Navigation helpers
  const handlePrevWeek = () => {
    const d = parseLocalDate(selectedWeekDate);
    d.setDate(d.getDate() - 7);
    setSelectedWeekDate(formatLocalDateStr(d));
  };

  const handleNextWeek = () => {
    const d = parseLocalDate(selectedWeekDate);
    d.setDate(d.getDate() + 7);
    setSelectedWeekDate(formatLocalDateStr(d));
  };

  const handleCurrentWeek = () => {
    setSelectedWeekDate(getTodayDateString());
  };

  // Toggle Weekly Employee payment status (persisted in backend MySQL)
  const handleToggleWeeklyStatus = async (emp) => {
    const nextStatus = emp.paymentStatus === 'PAID' ? 'PENDING' : 'PAID';
    const nextDate = nextStatus === 'PAID' ? getTodayDateString() : null;
    try {
      await salaryService.updateWeekly({
        employeeId: emp.employeeId,
        weekStartDate: emp.startDate,
        weekEndDate: emp.endDate,
        paymentStatus: nextStatus,
        paymentDate: nextDate
      });
      if (nextStatus === 'PAID') {
        confetti({ particleCount: 65, spread: 70, origin: { y: 0.6 } });
        toast.success(`Marked ${emp.employeeName} salary as PAID!`);
      } else {
        toast.info(`Marked ${emp.employeeName} salary as PENDING.`);
      }
      fetchWeeklySalary();
    } catch (err) {
      toast.error(err.message || 'Failed to save weekly payment status.');
    }
  };

  // Open Google Pay Online Payment Modal (works for both Weekly & Monthly)
  const handleOpenGPayModal = (rec, isMonthly = false) => {
    if (isMonthly) {
      const empObj = employees.find(e => e.id === rec.employeeId);
      const phone = rec.employeePhone || empObj?.phone || '';
      const upi = buildUpiDetails(phone, rec.employeeName, rec.finalSalary, `Monthly_Salary_${rec.salaryMonth}`);
      setGpayRecord({
        ...rec,
        isMonthly: true,
        phone,
        dateRangeText: `Month: ${rec.salaryMonth}`,
        upiId: upi.upiId,
        upiPaymentUrl: upi.upiPaymentUrl
      });
    } else {
      setGpayRecord({ ...rec, isMonthly: false });
    }
    setCopiedUpi(false);
    setCopiedPhone(false);
    setGpayModalOpen(true);
  };

  const handleCopyUpi = () => {
    if (!gpayRecord?.upiId) return;
    navigator.clipboard.writeText(gpayRecord.upiId);
    setCopiedUpi(true);
    toast.success('UPI ID copied to clipboard: ' + gpayRecord.upiId);
    setTimeout(() => setCopiedUpi(false), 2500);
  };

  const handleCopyPhone = () => {
    if (!gpayRecord?.phone) return;
    const cleanPhone = gpayRecord.phone.replace(/[^0-9]/g, '');
    navigator.clipboard.writeText(cleanPhone);
    setCopiedPhone(true);
    toast.success('Phone number copied for Google Pay: ' + cleanPhone);
    setTimeout(() => setCopiedPhone(false), 2500);
  };

  const handleMarkGPayPaid = async () => {
    if (!gpayRecord) return;
    try {
      if (gpayRecord.isMonthly) {
        await salaryService.update(gpayRecord.id, {
          paymentStatus: 'PAID',
          paymentDate: getTodayDateString()
        });
        confetti({ particleCount: 75, spread: 80, origin: { y: 0.7 } });
        toast.success(`Marked ${gpayRecord.employeeName} monthly salary as PAID!`);
        setGpayModalOpen(false);
        fetchMonthlySalary();
      } else {
        await salaryService.updateWeekly({
          employeeId: gpayRecord.employeeId,
          weekStartDate: gpayRecord.startDate,
          weekEndDate: gpayRecord.endDate,
          paymentStatus: 'PAID',
          paymentDate: getTodayDateString()
        });
        confetti({ particleCount: 65, spread: 70, origin: { y: 0.6 } });
        toast.success(`Marked ${gpayRecord.employeeName} weekly salary as PAID!`);
        setGpayModalOpen(false);
        fetchWeeklySalary();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to confirm payment status.');
    }
  };

  const handleOpenPayslip = (rec, isWeekly = false) => {
    setPayslipRecord({
      ...rec,
      isWeekly
    });
    setPayslipModalOpen(true);
  };

  // Monthly calculate all
  const handleCalculateAll = async () => {
    setCalculating(true);
    try {
      await salaryService.calculate({ month: selectedMonth });
      toast.success(`Salaries for ${selectedMonth} calculated automatically from attendance shifts!`);
      fetchMonthlySalary();
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
    } catch (err) {
      toast.error(err.message || 'Failed to calculate salaries.');
    } finally {
      setCalculating(false);
    }
  };

  const handleOpenEdit = (rec, isWeekly = false) => {
    setSelectedRecord({ ...rec, isWeekly });
    setEditForm({
      overtime: rec.overtime || 0,
      bonus: rec.bonus || 0,
      advance: rec.advance || 0,
      deduction: rec.deduction || 0,
      paymentStatus: rec.paymentStatus || 'PENDING',
      paymentDate: rec.paymentDate || (rec.paymentStatus === 'PAID' ? getTodayDateString() : ''),
      notes: rec.notes || ''
    });
    setEditModalOpen(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!selectedRecord) return;

    setSavingEdit(true);
    try {
      const payload = {
        overtime: Number(editForm.overtime || 0),
        bonus: Number(editForm.bonus || 0),
        advance: Number(editForm.advance || 0),
        deduction: Number(editForm.deduction || 0),
        paymentStatus: editForm.paymentStatus,
        paymentDate: editForm.paymentStatus === 'PAID' ? (editForm.paymentDate || getTodayDateString()) : null,
        notes: editForm.notes || ''
      };

      if (selectedRecord.isWeekly) {
        await salaryService.updateWeekly({
          employeeId: selectedRecord.employeeId,
          weekStartDate: selectedRecord.startDate,
          weekEndDate: selectedRecord.endDate,
          ...payload
        });
        toast.success('Weekly salary adjustment and status saved!');
        setEditModalOpen(false);
        fetchWeeklySalary();
      } else {
        await salaryService.update(selectedRecord.id, payload);
        toast.success('Salary adjustment and status updated successfully!');
        setEditModalOpen(false);
        fetchMonthlySalary();
      }

      if (editForm.paymentStatus === 'PAID') {
        confetti({ particleCount: 75, spread: 80, origin: { y: 0.7 } });
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update salary.');
    } finally {
      setSavingEdit(false);
    }
  };

  // Weekly Totals
  const weeklyTotalCrewShifts = weeklyEmployees.reduce((sum, e) => sum + Number(e.totalShifts || 0), 0);
  const weeklyTotalGrandSalary = weeklyEmployees.reduce((sum, e) => sum + Number(e.finalSalary || 0), 0);
  const weeklyPaidCount = weeklyEmployees.filter(e => e.paymentStatus === 'PAID').length;

  // Monthly Summaries
  const totalShiftSalary = salaryRecords.reduce((sum, r) => sum + Number(r.shiftSalary || 0), 0);
  const totalFinalSalary = salaryRecords.reduce((sum, r) => sum + Number(r.finalSalary || 0), 0);
  const monthlyPaidCount = salaryRecords.filter(r => r.paymentStatus === 'PAID').length;

  return (
    <div>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16,
        marginBottom: 20
      }}>
        <div>
          <div style={{ fontSize: '0.76rem', color: 'var(--primary)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>
            {profile?.businessName || 'R. NIPEKSHA'} • Owner: {profile?.ownerName || 'J. RAJAMANICKAM'}
          </div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: 4 }}>Salary & Payroll Management</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Weekly (Monday–Saturday) & Monthly shift wage calculation • Direct Google Pay (GPay) online payout
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div style={{ display: 'flex', gap: 6, background: 'var(--bg-card)', padding: 4, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
          <button
            onClick={() => setSalaryMode('WEEKLY')}
            style={{
              background: salaryMode === 'WEEKLY' ? 'var(--primary)' : 'transparent',
              color: salaryMode === 'WEEKLY' ? '#0B0F19' : 'var(--text-muted)',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              padding: '8px 16px',
              fontWeight: 800,
              fontSize: '0.88rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              transition: 'all 0.2s ease'
            }}
          >
            <Clock size={16} />
            <span>Weekly Salary (Mon - Sat)</span>
          </button>
          <button
            onClick={() => setSalaryMode('MONTHLY')}
            style={{
              background: salaryMode === 'MONTHLY' ? 'var(--primary)' : 'transparent',
              color: salaryMode === 'MONTHLY' ? '#0B0F19' : 'var(--text-muted)',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              padding: '8px 16px',
              fontWeight: 800,
              fontSize: '0.88rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              transition: 'all 0.2s ease'
            }}
          >
            <Calendar size={16} />
            <span>Monthly Salary</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* SECTION 1: WEEKLY SALARY MODE (MONDAY TO SATURDAY CYCLE)   */}
      {/* ========================================================= */}
      {salaryMode === 'WEEKLY' && (
        <>
          {/* Week Selector Bar */}
          <div className="panel" style={{ padding: '14px 20px', marginBottom: 20 }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 16
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button
                  onClick={handlePrevWeek}
                  className="btn btn-secondary btn-sm"
                  title="Previous Week"
                >
                  <ChevronLeft size={16} />
                </button>
                <input
                  type="date"
                  className="form-input"
                  style={{ fontWeight: 700, fontSize: '0.92rem', width: 160 }}
                  value={selectedWeekDate}
                  onChange={(e) => setSelectedWeekDate(e.target.value)}
                />
                <button
                  onClick={handleNextWeek}
                  className="btn btn-secondary btn-sm"
                  title="Next Week"
                >
                  <ChevronRight size={16} />
                </button>
                <button
                  onClick={handleCurrentWeek}
                  className="btn btn-secondary btn-sm"
                >
                  This Week
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  background: 'rgba(245, 158, 11, 0.12)',
                  border: '1px solid rgba(245, 158, 11, 0.3)',
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.88rem',
                  fontWeight: 800,
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8
                }}>
                  <Clock size={15} />
                  <span>Cycle: {weeklySummary?.weekLabel || 'Monday to Saturday'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 4 Weekly KPI Summary Cards */}
          <div className="stats-grid" style={{ marginBottom: 24 }}>
            <div className="stat-card" style={{ borderLeft: '4px solid var(--primary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div className="stat-card-title">One Week Total Salary (All Crew)</div>
                  <div className="stat-card-value" style={{ color: 'var(--primary)', fontSize: '1.9rem' }}>
                    {formatINR(weeklyTotalGrandSalary)}
                  </div>
                  <div className="stat-card-subtext">Sum of all employees for this week</div>
                </div>
                <div style={{ padding: 10, background: 'rgba(245, 158, 11, 0.15)', borderRadius: 12, color: 'var(--primary)' }}>
                  <Banknote size={24} />
                </div>
              </div>
            </div>

            <div className="stat-card" style={{ borderLeft: '4px solid var(--info)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div className="stat-card-title">Total Crew Shifts Worked</div>
                  <div className="stat-card-value" style={{ color: 'var(--info)' }}>
                    {weeklyTotalCrewShifts} <span style={{ fontSize: '1rem', fontWeight: 600 }}>shifts</span>
                  </div>
                  <div className="stat-card-subtext">Monday to Saturday total crew shifts</div>
                </div>
                <div style={{ padding: 10, background: 'rgba(14, 165, 233, 0.15)', borderRadius: 12, color: 'var(--info)' }}>
                  <Clock size={24} />
                </div>
              </div>
            </div>

            <div className="stat-card" style={{ borderLeft: '4px solid var(--success)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div className="stat-card-title">Weekly Payout Status</div>
                  <div className="stat-card-value" style={{ color: 'var(--success)' }}>
                    {weeklyPaidCount} / {weeklyEmployees.length}
                  </div>
                  <div className="stat-card-subtext">Electricians marked as Paid</div>
                </div>
                <div style={{ padding: 10, background: 'rgba(16, 185, 129, 0.15)', borderRadius: 12, color: 'var(--success)' }}>
                  <CheckCircle size={24} />
                </div>
              </div>
            </div>

            <div className="stat-card" style={{ borderLeft: '4px solid #8B5CF6' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div className="stat-card-title">Shift Calculation Formula</div>
                  <div style={{ fontSize: '0.98rem', fontWeight: 800, color: 'var(--text-main)', marginTop: 8 }}>
                    Shift / Day × Assigned Rate
                  </div>
                  <div className="stat-card-subtext">Monday to Saturday shifts totaled on Saturday</div>
                </div>
                <div style={{ padding: 10, background: 'rgba(139, 92, 246, 0.15)', borderRadius: 12, color: '#8B5CF6' }}>
                  <Calculator size={24} />
                </div>
              </div>
            </div>
          </div>

          {/* Weekly Employees Table */}
          <div className="panel">
            <div className="panel-header">
              <div className="panel-title">
                <Banknote size={19} color="var(--primary)" />
                <span>Individual Weekly Salary Breakdown ({weeklyEmployees.length} Electricians)</span>
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Shows date range, shift count & instant Google Pay (GPay) button
              </div>
            </div>

            <div className="table-responsive">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Emp Code</th>
                    <th>Electrician Name</th>
                    <th>Mobile Phone</th>
                    <th>Shift Date Range</th>
                    <th>Shifts Worked</th>
                    <th>Rate / Shift</th>
                    <th>Gross Salary</th>
                    <th>Total Weekly Salary</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>GPay Online Payment & Slip</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={10} style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
                        Loading weekly salary calculation...
                      </td>
                    </tr>
                  ) : weeklyEmployees.length === 0 ? (
                    <tr>
                      <td colSpan={10} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                          <AlertCircle size={32} color="var(--primary)" />
                          <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-main)' }}>
                            No Electricians Added Yet
                          </div>
                          <p style={{ maxWidth: 420, fontSize: '0.84rem', margin: 0 }}>
                            Add electrician employees in the Electricians page to automatically calculate weekly shifts and payouts.
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    weeklyEmployees.map(emp => (
                      <tr key={emp.employeeId}>
                        <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                          {emp.employeeCode}
                        </td>
                        <td>
                          <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{emp.employeeName}</div>
                        </td>
                        <td>
                          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            {emp.phone || '—'}
                          </span>
                        </td>
                        <td>
                          <span style={{
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            background: 'rgba(14, 165, 233, 0.1)',
                            border: '1px solid rgba(14, 165, 233, 0.25)',
                            color: 'var(--info)',
                            padding: '3px 8px',
                            borderRadius: 4,
                            whiteSpace: 'nowrap'
                          }}>
                            {emp.dateRangeText}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontWeight: 800, fontSize: '0.98rem', color: 'var(--text-main)' }}>
                            {emp.totalShifts}
                          </span>
                          <span style={{ fontSize: '0.74rem', color: 'var(--text-dim)', marginLeft: 3 }}>shifts</span>
                        </td>
                        <td>
                          {formatINR(emp.salaryPerShift)}
                        </td>
                        <td>
                          {formatINR(emp.shiftSalary)}
                        </td>
                        <td>
                          <span style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--primary)' }}>
                            {formatINR(emp.finalSalary)}
                          </span>
                        </td>
                        <td>
                          <button
                            onClick={() => handleToggleWeeklyStatus(emp)}
                            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                            title="Click to toggle Paid / Pending"
                          >
                            <StatusBadge status={emp.paymentStatus} />
                          </button>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
                            {/* GPay Online Payment Button */}
                            <button
                              onClick={() => handleOpenGPayModal(emp, false)}
                              className="btn btn-sm"
                              style={{
                                background: 'linear-gradient(135deg, #1A73E8 0%, #1557B0 100%)',
                                color: '#FFFFFF',
                                fontWeight: 700,
                                border: 'none',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                                padding: '6px 12px',
                                boxShadow: '0 2px 8px rgba(26, 115, 232, 0.35)'
                              }}
                              title="Pay Employee Salary via Google Pay / UPI"
                            >
                              <Send size={13} />
                              <span>Pay via GPay</span>
                            </button>

                            {/* Adjust Weekly Bonus / Advance / Deduction */}
                            <button
                              onClick={() => handleOpenEdit(emp, true)}
                              className="btn btn-secondary btn-sm"
                              title="Adjust Weekly Overtime, Bonus, Advance or Deduction"
                            >
                              <Edit2 size={14} />
                            </button>

                            {/* View / Print Weekly Slip */}
                            <button
                              onClick={() => handleOpenPayslip({
                                ...emp,
                                salaryMonth: emp.dateRangeText
                              }, true)}
                              className="btn btn-secondary btn-sm"
                              title="Print Weekly Payslip Receipt"
                            >
                              <Printer size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Total Footer Summary */}
            {weeklyEmployees.length > 0 && (
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px 20px',
                borderTop: '1px solid var(--border-color)',
                background: 'rgba(15, 23, 42, 0.4)',
                flexWrap: 'wrap',
                gap: 12
              }}>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  Total Crew Shifts: <strong>{weeklyTotalCrewShifts} shifts</strong> across <strong>{weeklyEmployees.length} electricians</strong>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-main)' }}>Complete Week Grand Total:</span>
                  <span style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary)' }}>
                    {formatINR(weeklyTotalGrandSalary)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* ========================================================= */}
      {/* SECTION 2: MONTHLY SALARY MODE                            */}
      {/* ========================================================= */}
      {salaryMode === 'MONTHLY' && (
        <>
          {/* Controls Bar */}
          <div className="panel" style={{ padding: '14px 20px', marginBottom: 20 }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 16
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Calendar size={18} color="var(--primary)" />
                <span style={{ fontWeight: 600 }}>Select Month:</span>
                <input
                  type="month"
                  className="form-input"
                  style={{ width: 170, fontWeight: 700 }}
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  onClick={handleCalculateAll}
                  className="btn btn-primary btn-sm"
                  disabled={calculating}
                >
                  <Calculator size={15} />
                  <span>{calculating ? 'Calculating...' : 'Recalculate Monthly Salaries'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Monthly KPI Grid */}
          <div className="stats-grid" style={{ marginBottom: 24 }}>
            <div className="stat-card">
              <div className="stat-card-title">Gross Shift Wages</div>
              <div className="stat-card-value" style={{ color: 'var(--primary)' }}>{formatINR(totalShiftSalary)}</div>
              <div className="stat-card-subtext">Total base shift pay</div>
            </div>
            <div className="stat-card">
              <div className="stat-card-title">Net Monthly Payroll</div>
              <div className="stat-card-value" style={{ color: 'var(--text-main)' }}>{formatINR(totalFinalSalary)}</div>
              <div className="stat-card-subtext">Payable after adjustments</div>
            </div>
            <div className="stat-card">
              <div className="stat-card-title">Paid Status</div>
              <div className="stat-card-value" style={{ color: 'var(--success)' }}>{monthlyPaidCount} / {salaryRecords.length}</div>
              <div className="stat-card-subtext">Employees fully paid</div>
            </div>
          </div>

          {/* Monthly Records Table */}
          <div className="panel">
            <div className="panel-header">
              <div className="panel-title">
                <Banknote size={19} color="var(--primary)" />
                <span>Monthly Payroll Records for {selectedMonth}</span>
              </div>
            </div>

            <div className="table-responsive">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Emp Code</th>
                    <th>Name</th>
                    <th>Shifts</th>
                    <th>Rate / Shift</th>
                    <th>Shift Pay</th>
                    <th>Bonus</th>
                    <th>Advance</th>
                    <th>Deduction</th>
                    <th>Final Salary</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={11} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                        Loading salary records...
                      </td>
                    </tr>
                  ) : salaryRecords.length === 0 ? (
                    <tr>
                      <td colSpan={11} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                        <div>No salary records generated for {selectedMonth} yet.</div>
                        <button
                          onClick={handleCalculateAll}
                          className="btn btn-primary btn-sm"
                          style={{ marginTop: 14 }}
                        >
                          <Calculator size={15} /> Calculate Salaries from Shifts
                        </button>
                      </td>
                    </tr>
                  ) : (
                    salaryRecords.map(rec => (
                      <tr key={rec.id}>
                        <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{rec.employeeCode}</td>
                        <td style={{ fontWeight: 600 }}>{rec.employeeName}</td>
                        <td style={{ fontWeight: 700 }}>{rec.totalShifts}</td>
                        <td>{formatINR(rec.salaryPerShift)}</td>
                        <td>{formatINR(rec.shiftSalary)}</td>
                        <td style={{ color: 'var(--success)' }}>+{formatINR(rec.bonus)}</td>
                        <td style={{ color: 'var(--danger)' }}>-{formatINR(rec.advance)}</td>
                        <td style={{ color: 'var(--danger)' }}>-{formatINR(rec.deduction)}</td>
                        <td>
                          <span style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-main)' }}>
                            {formatINR(rec.finalSalary)}
                          </span>
                        </td>
                        <td><StatusBadge status={rec.paymentStatus} /></td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                            <button
                              onClick={() => handleOpenGPayModal(rec, true)}
                              className="btn btn-sm"
                              style={{
                                background: 'linear-gradient(135deg, #1A73E8 0%, #1557B0 100%)',
                                color: '#FFFFFF',
                                fontWeight: 700,
                                border: 'none',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 5,
                                padding: '5px 10px'
                              }}
                              title="Pay Monthly Salary via Google Pay / UPI"
                            >
                              <Send size={13} />
                              <span>GPay</span>
                            </button>
                            <button onClick={() => handleOpenEdit(rec, false)} className="btn btn-secondary btn-sm" title="Adjust Salary">
                              <Edit2 size={14} />
                            </button>
                            <button onClick={() => handleOpenPayslip(rec, false)} className="btn btn-secondary btn-sm" title="Print Payslip">
                              <Printer size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ========================================================= */}
      {/* GOOGLE PAY (GPAY) ONLINE TRANSACTION MODAL                */}
      {/* ========================================================= */}
      <Modal
        isOpen={gpayModalOpen}
        onClose={() => setGpayModalOpen(false)}
        title="Google Pay (GPay) Online Salary Transfer"
        maxWidth="500px"
      >
        {gpayRecord && (
          <div>
            {/* Header with GPay Styling */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(26, 115, 232, 0.15) 0%, rgba(15, 23, 42, 0.8) 100%)',
              border: '1px solid rgba(26, 115, 232, 0.4)',
              borderRadius: 'var(--radius-lg)',
              padding: '20px',
              textAlign: 'center',
              marginBottom: 20
            }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                background: '#FFFFFF',
                color: '#1F2937',
                padding: '6px 14px',
                borderRadius: 'var(--radius-full)',
                fontWeight: 800,
                fontSize: '0.86rem',
                boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                marginBottom: 12
              }}>
                <span style={{ color: '#4285F4', fontWeight: 900 }}>G</span>
                <span style={{ color: '#EA4335', fontWeight: 900 }}>P</span>
                <span style={{ color: '#FBBC05', fontWeight: 900 }}>a</span>
                <span style={{ color: '#34A853', fontWeight: 900 }}>y</span>
                <span style={{ marginLeft: 2, color: '#374151' }}>UPI Direct Transfer</span>
              </div>

              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                Paying Electrician
              </div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 6px 0' }}>
                {gpayRecord.employeeName}
              </h2>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-dim)' }}>
                {gpayRecord.employeeCode} • {gpayRecord.dateRangeText}
              </div>

              <div style={{
                marginTop: 14,
                padding: '12px',
                background: 'rgba(15, 23, 42, 0.8)',
                borderRadius: 'var(--radius-md)',
                display: 'inline-block'
              }}>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Total Shift Payable Amount
                </div>
                <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--primary)', marginTop: 2 }}>
                  {formatINR(gpayRecord.finalSalary)}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  {gpayRecord.totalShifts} Shifts × ₹{gpayRecord.salaryPerShift}
                </div>
              </div>
            </div>

            {/* QR Code and Quick Pay actions */}
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{
                background: '#FFFFFF',
                padding: 12,
                borderRadius: 16,
                display: 'inline-block',
                boxShadow: '0 4px 14px rgba(0,0,0,0.25)',
                marginBottom: 12
              }}>
                {gpayRecord.upiPaymentUrl ? (
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(gpayRecord.upiPaymentUrl)}`}
                    alt="Scan with Google Pay"
                    style={{ width: 180, height: 180, display: 'block' }}
                  />
                ) : (
                  <div style={{ width: 180, height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666' }}>
                    <QrCode size={48} />
                  </div>
                )}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                📱 Scan this QR code with <strong>Google Pay</strong>, PhonePe, or Paytm app to pay instantly.
              </div>
            </div>

            {/* Mobile Number & UPI ID quick copy */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 14px',
                background: 'var(--bg-card)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)'
              }}>
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>Employee Mobile Number</div>
                  <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.92rem' }}>
                    {gpayRecord.phone || 'No phone recorded'}
                  </div>
                </div>
                {gpayRecord.phone && (
                  <button onClick={handleCopyPhone} className="btn btn-secondary btn-sm">
                    {copiedPhone ? <Check size={14} color="var(--success)" /> : <Copy size={14} />}
                    <span>{copiedPhone ? 'Copied' : 'Copy'}</span>
                  </button>
                )}
              </div>

              {gpayRecord.upiId && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  background: 'var(--bg-card)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)'
                }}>
                  <div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>UPI ID (GPay)</div>
                    <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.92rem' }}>
                      {gpayRecord.upiId}
                    </div>
                  </div>
                  <button onClick={handleCopyUpi} className="btn btn-secondary btn-sm">
                    {copiedUpi ? <Check size={14} color="var(--success)" /> : <Copy size={14} />}
                    <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* 1-Click Open in App Link */}
            {gpayRecord.upiPaymentUrl && (
              <a
                href={gpayRecord.upiPaymentUrl}
                className="btn btn-full btn-lg"
                style={{
                  background: 'linear-gradient(135deg, #1A73E8 0%, #1557B0 100%)',
                  color: '#FFFFFF',
                  fontWeight: 800,
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  marginBottom: 12
                }}
              >
                <span>Launch Google Pay / UPI App</span>
                <ExternalLink size={18} />
              </a>
            )}

            {/* Mark as Paid button */}
            <button
              onClick={handleMarkGPayPaid}
              className="btn btn-primary btn-full"
              style={{ fontWeight: 800 }}
            >
              <CheckCircle size={17} />
              <span>Confirm & Mark as Paid</span>
            </button>
          </div>
        )}
      </Modal>

      {/* ========================================================= */}
      {/* MONTHLY EDIT / ADJUST MODAL                                */}
      {/* ========================================================= */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={selectedRecord ? `Adjust Salary - ${selectedRecord.employeeName}` : 'Salary Adjustments'}
        maxWidth="540px"
      >
        <form onSubmit={handleSaveEdit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Bonus (₹)</label>
              <input
                type="number"
                min="0"
                step="100"
                className="form-input"
                value={editForm.bonus}
                onChange={(e) => setEditForm({ ...editForm, bonus: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Overtime (₹)</label>
              <input
                type="number"
                min="0"
                step="100"
                className="form-input"
                value={editForm.overtime}
                onChange={(e) => setEditForm({ ...editForm, overtime: e.target.value })}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Advance Paid (₹)</label>
              <input
                type="number"
                min="0"
                step="100"
                className="form-input"
                value={editForm.advance}
                onChange={(e) => setEditForm({ ...editForm, advance: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Deduction (₹)</label>
              <input
                type="number"
                min="0"
                step="100"
                className="form-input"
                value={editForm.deduction}
                onChange={(e) => setEditForm({ ...editForm, deduction: e.target.value })}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Payment Status</label>
              <select
                className="form-select"
                value={editForm.paymentStatus}
                onChange={(e) => setEditForm({
                  ...editForm,
                  paymentStatus: e.target.value,
                  paymentDate: e.target.value === 'PAID' && !editForm.paymentDate ? getTodayDateString() : editForm.paymentDate
                })}
              >
                <option value="PENDING">PENDING</option>
                <option value="PAID">PAID</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Payment Date</label>
              <input
                type="date"
                className="form-input"
                value={editForm.paymentDate || ''}
                onChange={(e) => setEditForm({ ...editForm, paymentDate: e.target.value })}
                disabled={editForm.paymentStatus !== 'PAID'}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Payment Notes</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Paid via GPay / Cash advance settled"
              value={editForm.notes || ''}
              onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
            />
          </div>

          <div className="modal-footer" style={{ margin: '20px -24px -24px', padding: '16px 24px' }}>
            <button type="button" onClick={() => setEditModalOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={savingEdit}>
              {savingEdit ? 'Updating...' : 'Save Adjustments'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ========================================================= */}
      {/* PRINTABLE PAYSLIP MODAL (WEEKLY / MONTHLY)                */}
      {/* ========================================================= */}
      <Modal
        isOpen={payslipModalOpen}
        onClose={() => setPayslipModalOpen(false)}
        title="Employee Salary Slip"
        maxWidth="500px"
      >
        {payslipRecord && (
          <div>
            <div style={{ textAlign: 'center', borderBottom: '2px dashed var(--border-color)', paddingBottom: 16, marginBottom: 16 }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 4px 0', color: 'var(--primary)' }}>
                {profile?.businessName || 'R. NIPEKSHA'}
              </h2>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                Owner: {profile?.ownerName || 'J. RAJAMANICKAM'}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4, fontWeight: 600 }}>
                {payslipRecord.isWeekly ? `Weekly Period: ${payslipRecord.dateRangeText || payslipRecord.salaryMonth}` : `Monthly Period: ${payslipRecord.salaryMonth}`}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: '0.85rem', marginBottom: 16 }}>
              <div><strong>Employee:</strong> {payslipRecord.employeeName}</div>
              <div><strong>Code:</strong> {payslipRecord.employeeCode}</div>
              <div><strong>Rate/Shift:</strong> {formatINR(payslipRecord.salaryPerShift)}</div>
              <div><strong>Shifts Worked:</strong> {payslipRecord.totalShifts} shifts</div>
              <div><strong>Date Range:</strong> {payslipRecord.dateRangeText || '—'}</div>
              <div><strong>Status:</strong> <StatusBadge status={payslipRecord.paymentStatus} /></div>
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', padding: '12px 0', marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                <span>Base Shift Earnings ({payslipRecord.totalShifts} × {formatINR(payslipRecord.salaryPerShift)}):</span>
                <strong>{formatINR(payslipRecord.shiftSalary)}</strong>
              </div>
              {Number(payslipRecord.overtime || 0) > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', color: 'var(--success)' }}>
                  <span>Overtime Pay:</span>
                  <strong>+{formatINR(payslipRecord.overtime)}</strong>
                </div>
              )}
              {Number(payslipRecord.bonus || 0) > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', color: 'var(--success)' }}>
                  <span>Bonus:</span>
                  <strong>+{formatINR(payslipRecord.bonus)}</strong>
                </div>
              )}
              {Number(payslipRecord.advance || 0) > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', color: 'var(--danger)' }}>
                  <span>Advance Deducted:</span>
                  <strong>-{formatINR(payslipRecord.advance)}</strong>
                </div>
              )}
              {Number(payslipRecord.deduction || 0) > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', color: 'var(--danger)' }}>
                  <span>Other Deductions:</span>
                  <strong>-{formatINR(payslipRecord.deduction)}</strong>
                </div>
              )}
              {payslipRecord.paymentDate && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  <span>Payment Date:</span>
                  <span>{formatDateIndian(payslipRecord.paymentDate)}</span>
                </div>
              )}
              {payslipRecord.notes && (
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 6, fontStyle: 'italic' }}>
                  Note: {payslipRecord.notes}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <span style={{ fontSize: '1.05rem', fontWeight: 800 }}>Total Final Salary:</span>
              <span style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--primary)' }}>
                {formatINR(payslipRecord.finalSalary)}
              </span>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={() => window.print()}
                className="btn btn-secondary btn-full"
              >
                <Printer size={16} /> Print Receipt
              </button>
              <button
                onClick={() => setPayslipModalOpen(false)}
                className="btn btn-primary btn-full"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
