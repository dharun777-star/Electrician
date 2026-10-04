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
  AlertCircle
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

export default function SalaryPage() {
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthString());
  const { profile } = useBusinessProfile();
  const [salaryRecords, setSalaryRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);

  // Edit / Adjust Modal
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

  // Payslip Modal
  const [payslipModalOpen, setPayslipModalOpen] = useState(false);
  const [payslipRecord, setPayslipRecord] = useState(null);

  const toast = useToast();

  const fetchSalaries = async () => {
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
    fetchSalaries();
    employeeService.getAll().then(res => setEmployees(res || []));
  }, [selectedMonth]);

  const handleCalculateAll = async () => {
    setCalculating(true);
    try {
      await salaryService.calculate({ month: selectedMonth });
      toast.success(`Salaries for ${selectedMonth} calculated automatically from attendance shifts!`);
      fetchSalaries();
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
    } catch (err) {
      toast.error(err.message || 'Failed to calculate salaries.');
    } finally {
      setCalculating(false);
    }
  };

  const handleOpenEdit = (rec) => {
    setSelectedRecord(rec);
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
      await salaryService.update(selectedRecord.id, editForm);
      toast.success('Salary adjustment and status updated successfully!');
      setEditModalOpen(false);
      fetchSalaries();

      if (editForm.paymentStatus === 'PAID') {
        confetti({ particleCount: 75, spread: 80, origin: { y: 0.7 } });
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update salary.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleOpenPayslip = (rec) => {
    setPayslipRecord(rec);
    setPayslipModalOpen(true);
  };

  // Summaries
  const totalShiftSalary = salaryRecords.reduce((sum, r) => sum + Number(r.shiftSalary || 0), 0);
  const totalBonuses = salaryRecords.reduce((sum, r) => sum + Number(r.bonus || 0), 0);
  const totalAdvances = salaryRecords.reduce((sum, r) => sum + Number(r.advance || 0), 0);
  const totalDeductions = salaryRecords.reduce((sum, r) => sum + Number(r.deduction || 0), 0);
  const totalFinalSalary = salaryRecords.reduce((sum, r) => sum + Number(r.finalSalary || 0), 0);
  const paidCount = salaryRecords.filter(r => r.paymentStatus === 'PAID').length;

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
            Automatic shift-based wage calculation from verified attendance, advances, and payment tracking
          </p>
        </div>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg-card)', padding: '6px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <Calendar size={16} color="var(--primary)" />
            <input
              type="month"
              className="form-input"
              style={{ border: 'none', background: 'transparent', padding: 0, fontWeight: 700, width: 140 }}
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            />
          </div>

          <button
            onClick={handleCalculateAll}
            className="btn btn-primary"
            disabled={calculating}
          >
            <Calculator size={18} />
            <span>{calculating ? 'Calculating...' : 'Recalculate All'}</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards for the Month */}
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-title">Shift Wages</span>
          <div className="stat-value">{formatINR(totalShiftSalary)}</div>
          <span className="stat-subtext">Base shift earnings</span>
        </div>

        <div className="stat-card">
          <span className="stat-title">Total Bonuses</span>
          <div className="stat-value" style={{ color: 'var(--success)' }}>+{formatINR(totalBonuses)}</div>
          <span className="stat-subtext">Performance incentives</span>
        </div>

        <div className="stat-card">
          <span className="stat-title">Advances Given</span>
          <div className="stat-value" style={{ color: 'var(--danger)' }}>-{formatINR(totalAdvances)}</div>
          <span className="stat-subtext">Prepaid amounts</span>
        </div>

        <div className="stat-card">
          <span className="stat-title">Deductions</span>
          <div className="stat-value" style={{ color: 'var(--danger)' }}>-{formatINR(totalDeductions)}</div>
          <span className="stat-subtext">Penalties / loans</span>
        </div>

        <div className="stat-card" style={{ borderColor: 'var(--primary)' }}>
          <span className="stat-title" style={{ color: 'var(--primary)' }}>Net Final Payroll</span>
          <div className="stat-value" style={{ color: 'var(--primary)' }}>{formatINR(totalFinalSalary)}</div>
          <span className="stat-subtext">{paidCount} of {salaryRecords.length} paid</span>
        </div>
      </div>

      {/* Salaries Table */}
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <Banknote size={19} color="var(--primary)" />
            <span>Payroll Records for {selectedMonth} ({salaryRecords.length})</span>
          </div>
        </div>

        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Emp ID</th>
                <th>Name</th>
                <th>Total Shifts</th>
                <th>Salary / Shift</th>
                <th>Shift Salary</th>
                <th>Bonus</th>
                <th>Advance</th>
                <th>Deduction</th>
                <th>Final Salary</th>
                <th>Payment Status</th>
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
                    <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                      {rec.employeeCode}
                    </td>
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
                    <td>
                      <StatusBadge status={rec.paymentStatus} />
                      {rec.paymentDate && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: 2 }}>
                          {formatDateIndian(rec.paymentDate)}
                        </div>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <button
                          onClick={() => handleOpenEdit(rec)}
                          className="btn btn-secondary btn-sm"
                          title="Adjust bonuses, deductions or mark as paid"
                        >
                          <Edit2 size={14} />
                          <span>Adjust</span>
                        </button>
                        <button
                          onClick={() => handleOpenPayslip(rec)}
                          className="btn btn-secondary btn-sm"
                          title="Print / View Payslip"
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
      </div>

      {/* Adjust Salary Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={`Adjust Salary: ${selectedRecord?.employeeName} (${selectedRecord?.salaryMonth})`}
        maxWidth="540px"
      >
        <form onSubmit={handleSaveEdit}>
          <div style={{ background: 'rgba(15, 23, 42, 0.6)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 14, marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Total Shifts Worked:</span>
              <strong style={{ color: 'var(--text-main)' }}>{selectedRecord?.totalShifts} shifts</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Base Shift Salary ({selectedRecord?.totalShifts} × {formatINR(selectedRecord?.salaryPerShift)}):</span>
              <strong style={{ color: 'var(--primary)' }}>{formatINR(selectedRecord?.shiftSalary)}</strong>
            </div>
          </div>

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
                onChange={(e) => {
                  const status = e.target.value;
                  setEditForm({
                    ...editForm,
                    paymentStatus: status,
                    paymentDate: status === 'PAID' && !editForm.paymentDate ? getTodayDateString() : editForm.paymentDate
                  });
                }}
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
            <label className="form-label">Notes</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Paid via UPI / Cash advance settlement"
              value={editForm.notes}
              onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
            />
          </div>

          {/* Live Net Preview */}
          <div style={{
            background: 'rgba(245, 158, 11, 0.1)',
            border: '1px solid rgba(245, 158, 11, 0.3)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 20
          }}>
            <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>Estimated Final Salary:</span>
            <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)' }}>
              {formatINR(
                Math.max(
                  0,
                  Number(selectedRecord?.shiftSalary || 0) +
                  Number(editForm.overtime || 0) +
                  Number(editForm.bonus || 0) -
                  Number(editForm.advance || 0) -
                  Number(editForm.deduction || 0)
                )
              )}
            </span>
          </div>

          <div className="modal-footer" style={{ margin: '0 -24px -24px', padding: '16px 24px' }}>
            <button
              type="button"
              onClick={() => setEditModalOpen(false)}
              className="btn btn-secondary"
              disabled={savingEdit}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={savingEdit}
            >
              {savingEdit ? 'Updating...' : 'Save Salary Adjustments'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Printable Payslip Modal */}
      <Modal
        isOpen={payslipModalOpen}
        onClose={() => setPayslipModalOpen(false)}
        title="Employee Salary Slip"
        maxWidth="500px"
      >
        {payslipRecord && (
          <div id="printable-payslip">
            <div style={{ textAlign: 'center', borderBottom: '2px solid var(--border-color)', paddingBottom: 16, marginBottom: 16 }}>
              <div style={{ fontSize: '0.74rem', color: 'var(--primary)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Electrical Contractor & Services
              </div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--text-main)', margin: '2px 0' }}>
                {profile?.businessName || 'R. NIPEKSHA'}
              </h2>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                Owner: {profile?.ownerName || 'J. RAJAMANICKAM'}
              </div>
              {profile?.address && (
                <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)', marginTop: 2 }}>
                  {profile.address}
                </div>
              )}
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 6, fontWeight: 600 }}>
                Salary Statement for Month: {payslipRecord.salaryMonth}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: '0.85rem', marginBottom: 16 }}>
              <div><strong>Employee:</strong> {payslipRecord.employeeName}</div>
              <div><strong>Code:</strong> {payslipRecord.employeeCode}</div>
              <div><strong>Rate/Shift:</strong> {formatINR(payslipRecord.salaryPerShift)}</div>
              <div><strong>Shifts Worked:</strong> {payslipRecord.totalShifts}</div>
              <div><strong>Status:</strong> <StatusBadge status={payslipRecord.paymentStatus} /></div>
              <div><strong>Paid Date:</strong> {formatDateIndian(payslipRecord.paymentDate)}</div>
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', padding: '12px 0', marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                <span>Shift Earnings:</span>
                <span>{formatINR(payslipRecord.shiftSalary)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', color: 'var(--success)' }}>
                <span>Bonus & Incentives:</span>
                <span>+{formatINR(payslipRecord.bonus)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                <span>Overtime:</span>
                <span>+{formatINR(payslipRecord.overtime)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', color: 'var(--danger)' }}>
                <span>Advances Deducted:</span>
                <span>-{formatINR(payslipRecord.advance)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', color: 'var(--danger)' }}>
                <span>Other Deductions:</span>
                <span>-{formatINR(payslipRecord.deduction)}</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '1.2rem', fontWeight: 800, padding: '8px 0' }}>
              <span>Net Take-Home Salary:</span>
              <span style={{ color: 'var(--primary)' }}>{formatINR(payslipRecord.finalSalary)}</span>
            </div>

            <div className="modal-footer" style={{ margin: '16px -24px -24px', padding: '16px 24px' }}>
              <button
                type="button"
                onClick={() => setPayslipModalOpen(false)}
                className="btn btn-secondary"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn btn-primary"
              >
                <Printer size={16} /> Print Payslip
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
