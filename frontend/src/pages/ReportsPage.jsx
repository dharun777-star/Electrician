import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  Calendar,
  Download,
  Printer,
  Filter,
  Users,
  CheckCircle2,
  DollarSign
} from 'lucide-react';
import { reportService } from '../services/reportService';
import { employeeService } from '../services/employeeService';
import { formatINR } from '../utils/currencyUtils';
import { formatDateIndian, getCurrentMonthString, getTodayDateString } from '../utils/dateUtils';
import { exportToCsv } from '../utils/exportUtils';
import { useToast } from '../hooks/useToast';
import { useBusinessProfile } from '../hooks/useBusinessProfile';

export default function ReportsPage() {
  const [period, setPeriod] = useState('MONTHLY'); // DAILY, WEEKLY, MONTHLY
  const { profile } = useBusinessProfile();
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthString());
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [employees, setEmployees] = useState([]);
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);

  const toast = useToast();

  const fetchReport = async () => {
    setLoading(true);
    try {
      const data = await reportService.getReport({
        period,
        month: period === 'MONTHLY' ? selectedMonth : undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        employeeId: selectedEmployeeId || undefined
      });
      setReportData(data);
    } catch (err) {
      toast.error('Failed to generate report.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
    employeeService.getAll().then(res => setEmployees(res || []));
  }, [period, selectedMonth, startDate, endDate, selectedEmployeeId]);

  const handleExportCsv = () => {
    if (!reportData || !reportData.items) return;
    const businessTitle = profile?.businessName || 'R. NIPEKSHA';
    const ownerTitle = profile?.ownerName || 'J. RAJAMANICKAM';

    const headers = [
      'Company',
      'Owner',
      'Emp Code',
      'Name',
      'Present Days',
      'Total Shifts',
      'Salary / Shift',
      'Shift Salary',
      'Overtime',
      'Bonus',
      'Advance',
      'Deduction',
      'Final Salary',
      'Payment Status'
    ];

    const rows = reportData.items.map(item => [
      businessTitle,
      ownerTitle,
      item.employeeCode,
      item.employeeName,
      item.presentDays,
      item.totalShifts,
      item.salaryPerShift,
      item.shiftSalary,
      item.overtime,
      item.bonus,
      item.advance,
      item.deduction,
      item.finalSalary,
      item.paymentStatus
    ]);

    exportToCsv(`${businessTitle.replace(/\s+/g, '_')}_Report_${period.toLowerCase()}_${selectedMonth}`, headers, rows);
  };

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
          <h1 style={{ fontSize: '1.75rem', marginBottom: 4 }}>Attendance & Salary Reports</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Daily, weekly, and monthly consolidated shifts, wage breakdowns and export options
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={handleExportCsv} className="btn btn-secondary">
            <Download size={16} />
            <span>Export CSV</span>
          </button>
          <button onClick={() => window.print()} className="btn btn-secondary">
            <Printer size={16} />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Filter and Period Selector */}
      <div className="panel" style={{ padding: '16px 20px', marginBottom: 20 }}>
        <div className="filter-bar" style={{ margin: 0 }}>
          {/* Period selector */}
          <div style={{ display: 'flex', background: 'var(--bg-input)', padding: 4, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            {['DAILY', 'WEEKLY', 'MONTHLY'].map(p => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                style={{
                  background: period === p ? 'var(--primary)' : 'transparent',
                  color: period === p ? '#0B0F19' : 'var(--text-muted)',
                  fontWeight: period === p ? 800 : 500,
                  fontSize: '0.8rem',
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                {p}
              </button>
            ))}
          </div>

          {period === 'MONTHLY' && (
            <div style={{ width: 160 }}>
              <input
                type="month"
                className="form-input"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              />
            </div>
          )}

          {(period === 'DAILY' || period === 'WEEKLY') && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                type="date"
                className="form-input"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                placeholder="Start Date"
              />
              {period === 'WEEKLY' && (
                <>
                  <span style={{ color: 'var(--text-dim)' }}>to</span>
                  <input
                    type="date"
                    className="form-input"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    placeholder="End Date"
                  />
                </>
              )}
            </div>
          )}

          <div style={{ width: 190 }}>
            <select
              className="form-select"
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
            >
              <option value="">All Electricians</option>
              {employees.map(e => (
                <option key={e.id} value={e.id}>{e.name} ({e.employeeCode})</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Aggregate Report Summary Metrics */}
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-title">Total Present Logs</span>
          <div className="stat-value">{reportData?.totalPresent ?? 0}</div>
          <span className="stat-subtext">{reportData?.totalAbsent ?? 0} absences</span>
        </div>

        <div className="stat-card">
          <span className="stat-title">Total Shifts Completed</span>
          <div className="stat-value" style={{ color: 'var(--text-primary)' }}>
            {reportData?.totalShifts ?? 0}
          </div>
          <span className="stat-subtext">Across period</span>
        </div>

        <div className="stat-card">
          <span className="stat-title">Shift Wages</span>
          <div className="stat-value">{formatINR(reportData?.totalShiftSalary ?? 0)}</div>
          <span className="stat-subtext">Base shift earnings</span>
        </div>

        <div className="stat-card">
          <span className="stat-title">Bonuses</span>
          <div className="stat-value" style={{ color: 'var(--success)' }}>
            +{formatINR(reportData?.totalBonus ?? 0)}
          </div>
          <span className="stat-subtext">Rewards / overtime</span>
        </div>

        <div className="stat-card" style={{ borderColor: 'var(--primary)' }}>
          <span className="stat-title" style={{ color: 'var(--primary)' }}>Total Net Wages</span>
          <div className="stat-value" style={{ color: 'var(--primary)' }}>
            {formatINR(reportData?.totalFinalSalary ?? 0)}
          </div>
          <span className="stat-subtext">Net payable sum</span>
        </div>
      </div>

      {/* Report Breakdown Table */}
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <BarChart3 size={19} color="var(--primary)" />
            <span>
              {period} Report: {reportData?.startDate ? `${formatDateIndian(reportData.startDate)} to ${formatDateIndian(reportData.endDate)}` : ''}
            </span>
          </div>
        </div>

        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Emp Code</th>
                <th>Name</th>
                <th>Days Present</th>
                <th>Total Shifts</th>
                <th>Rate / Shift</th>
                <th>Shift Salary</th>
                <th>Bonus</th>
                <th>Advance</th>
                <th>Deduction</th>
                <th>Final Salary</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={11} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    Generating report data...
                  </td>
                </tr>
              ) : (!reportData?.items || reportData.items.length === 0) ? (
                <tr>
                  <td colSpan={11} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    No report data found for this selection.
                  </td>
                </tr>
              ) : (
                reportData.items.map(item => (
                  <tr key={item.employeeId}>
                    <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                      {item.employeeCode}
                    </td>
                    <td style={{ fontWeight: 600 }}>{item.employeeName}</td>
                    <td>{item.presentDays} days</td>
                    <td style={{ fontWeight: 700 }}>{item.totalShifts}</td>
                    <td>{formatINR(item.salaryPerShift)}</td>
                    <td>{formatINR(item.shiftSalary)}</td>
                    <td style={{ color: 'var(--success)' }}>+{formatINR(item.bonus)}</td>
                    <td style={{ color: 'var(--danger)' }}>-{formatINR(item.advance)}</td>
                    <td style={{ color: 'var(--danger)' }}>-{formatINR(item.deduction)}</td>
                    <td>
                      <span style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-main)' }}>
                        {formatINR(item.finalSalary)}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${item.paymentStatus === 'PAID' ? 'badge-success' : 'badge-warning'}`}>
                        {item.paymentStatus}
                      </span>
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
