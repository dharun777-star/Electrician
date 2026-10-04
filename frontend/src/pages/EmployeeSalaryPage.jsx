import React, { useState, useEffect } from 'react';
import { Banknote, Calendar, CheckCircle2, Clock, Printer } from 'lucide-react';
import { salaryService } from '../services/salaryService';
import StatusBadge from '../components/StatusBadge';
import { formatINR } from '../utils/currencyUtils';
import { formatDateIndian } from '../utils/dateUtils';
import { useToast } from '../hooks/useToast';

export default function EmployeeSalaryPage() {
  const [salaries, setSalaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    const fetchSalaries = async () => {
      setLoading(true);
      try {
        const data = await salaryService.getMyHistory();
        setSalaries(data || []);
      } catch (err) {
        toast.error('Failed to load your salary records.');
      } finally {
        setLoading(false);
      }
    };

    fetchSalaries();
  }, []);

  const latest = salaries.length > 0 ? salaries[0] : null;

  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: '1.65rem', marginBottom: 4 }}>My Salary & Payslips</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
          Breakdown of shifts, bonuses, advances, deductions, and payment status
        </p>
      </div>

      {/* Latest Month Highlight Card */}
      {latest && (
        <div className="mobile-hero-card" style={{ padding: '20px 24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
              Latest Payroll ({latest.salaryMonth})
            </span>
            <StatusBadge status={latest.paymentStatus} />
          </div>

          <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--primary)', marginBottom: 12 }}>
            {formatINR(latest.finalSalary)}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, fontSize: '0.85rem' }}>
            <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '8px 12px', borderRadius: 'var(--radius-md)' }}>
              <span style={{ color: 'var(--text-dim)', display: 'block', fontSize: '0.72rem' }}>Shifts Logged</span>
              <strong>{latest.totalShifts} shifts ({formatINR(latest.salaryPerShift)}/shift)</strong>
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '8px 12px', borderRadius: 'var(--radius-md)' }}>
              <span style={{ color: 'var(--text-dim)', display: 'block', fontSize: '0.72rem' }}>Base Shift Wages</span>
              <strong>{formatINR(latest.shiftSalary)}</strong>
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '8px 12px', borderRadius: 'var(--radius-md)' }}>
              <span style={{ color: 'var(--text-dim)', display: 'block', fontSize: '0.72rem' }}>Bonuses & Overtime</span>
              <strong style={{ color: 'var(--success)' }}>+{formatINR(Number(latest.bonus || 0) + Number(latest.overtime || 0))}</strong>
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '8px 12px', borderRadius: 'var(--radius-md)' }}>
              <span style={{ color: 'var(--text-dim)', display: 'block', fontSize: '0.72rem' }}>Advances & Deductions</span>
              <strong style={{ color: 'var(--danger)' }}>-{formatINR(Number(latest.advance || 0) + Number(latest.deduction || 0))}</strong>
            </div>
          </div>
        </div>
      )}

      {/* Monthly History Table */}
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <Banknote size={18} color="var(--primary)" />
            <span>Monthly Payslip History ({salaries.length})</span>
          </div>
        </div>

        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Month</th>
                <th>Shifts</th>
                <th>Shift Salary</th>
                <th>Bonus</th>
                <th>Deductions</th>
                <th>Final Net</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    Loading salary history...
                  </td>
                </tr>
              ) : salaries.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    No salary records issued yet.
                  </td>
                </tr>
              ) : (
                salaries.map(s => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 700 }}>{s.salaryMonth}</td>
                    <td>{s.totalShifts}</td>
                    <td>{formatINR(s.shiftSalary)}</td>
                    <td style={{ color: 'var(--success)' }}>+{formatINR(s.bonus)}</td>
                    <td style={{ color: 'var(--danger)' }}>-{formatINR(Number(s.advance || 0) + Number(s.deduction || 0))}</td>
                    <td style={{ fontWeight: 800, color: 'var(--text-main)', fontSize: '0.98rem' }}>
                      {formatINR(s.finalSalary)}
                    </td>
                    <td>
                      <StatusBadge status={s.paymentStatus} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
