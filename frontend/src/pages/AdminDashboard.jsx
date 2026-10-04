import React, { useState, useEffect } from 'react';
import {
  Users,
  CalendarCheck,
  UserX,
  Radio,
  Zap,
  Banknote,
  Clock,
  ArrowUpRight,
  MapPin,
  PlusCircle,
  FileSpreadsheet,
  CheckCircle2,
  Calendar,
  AlertCircle
} from 'lucide-react';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { dashboardService } from '../services/dashboardService';
import { useBusinessProfile } from '../hooks/useBusinessProfile';
import { formatINR } from '../utils/currencyUtils';
import { formatDateIndian, getDayName, formatTimeOnly } from '../utils/dateUtils';
import { useToast } from '../hooks/useToast';

export default function AdminDashboard({ onNavigate }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { profile } = useBusinessProfile();
  const toast = useToast();

  const fetchStats = async () => {
    try {
      const data = await dashboardService.getStats();
      setStats(data);
    } catch (err) {
      toast.error('Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    // Auto-refresh stats every 30 seconds for live monitoring
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const businessTitle = profile?.businessName || stats?.businessName || 'R. NIPEKSHA';
  const ownerTitle = profile?.ownerName || stats?.ownerName || 'J. RAJAMANICKAM';

  return (
    <div>
      {/* Business Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.7) 0%, rgba(15, 23, 42, 0.9) 100%)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        padding: '24px 28px',
        marginBottom: 24,
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: 300,
          height: '100%',
          background: 'radial-gradient(circle at top right, rgba(245, 158, 11, 0.08) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />

        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span className="live-pulse" style={{ background: 'var(--primary)', width: 8, height: 8 }} />
              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Electrical Contractor Operations
              </span>
            </div>
            <h1 style={{ fontSize: '2.1rem', fontWeight: 800, marginBottom: 4, letterSpacing: '0.02em', color: 'var(--text-main)' }}>
              {businessTitle}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 12, fontSize: '0.95rem' }}>
              <span style={{ color: 'var(--text-main)', fontWeight: 700 }}>
                Owner: <span style={{ color: 'var(--primary)' }}>{ownerTitle}</span>
              </span>
              <span style={{ color: 'var(--border-color)' }}>•</span>
              <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
                <Calendar size={14} color="var(--primary)" />
                {stats?.currentDate || formatDateIndian(new Date())} ({stats?.currentDay || getDayName(new Date())})
              </span>
            </div>
          </div>

          {/* Quick Actions */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              onClick={() => onNavigate('employees')}
              className="btn btn-primary btn-sm"
            >
              <PlusCircle size={16} />
              <span>Add Employee</span>
            </button>
            <button
              onClick={() => onNavigate('attendance')}
              className="btn btn-secondary btn-sm"
            >
              <CalendarCheck size={16} />
              <span>Attendance Module</span>
            </button>
            <button
              onClick={() => onNavigate('salary')}
              className="btn btn-secondary btn-sm"
            >
              <Banknote size={16} />
              <span>Payroll & Salary</span>
            </button>
            <button
              onClick={() => onNavigate('locations')}
              className="btn btn-secondary btn-sm"
            >
              <MapPin size={16} />
              <span>GPS Map</span>
            </button>
          </div>
        </div>
      </div>

      {/* 8 Metric KPI Cards Grid */}
      <div className="stats-grid">
        <StatCard
          title="Total Employees"
          value={stats?.totalEmployees ?? '-'}
          subtext={`${stats?.activeEmployees ?? 0} active electricians`}
          icon={Users}
          color="blue"
        />

        <StatCard
          title="Present Today"
          value={stats?.presentToday ?? '-'}
          subtext="Full on-duty crew"
          icon={CalendarCheck}
          color="success"
        />

        <StatCard
          title="Half Day Today"
          value={stats?.halfDayToday ?? 0}
          subtext="0.5 shift allocated"
          icon={Clock}
          color="primary"
        />

        <StatCard
          title="Absent Today"
          value={stats?.absentToday ?? '-'}
          subtext="Unexcused absence"
          icon={UserX}
          color="danger"
        />

        <StatCard
          title="On Leave"
          value={stats?.leaveToday ?? 0}
          subtext="Approved leave"
          icon={AlertCircle}
          color="blue"
        />

        <StatCard
          title="Currently Working"
          value={stats?.currentlyWorking ?? '-'}
          subtext="Active on-site GPS sessions"
          icon={Radio}
          color="success"
        />

        <StatCard
          title="Completed Work"
          value={stats?.completedWorkToday ?? 0}
          subtext="Sessions ended today"
          icon={CheckCircle2}
          color="blue"
        />

        <StatCard
          title="Today's Shifts"
          value={stats?.totalShiftsToday ?? '0'}
          subtext="Total shifts logged today"
          icon={Zap}
          color="primary"
        />
      </div>

      {/* Dedicated Section: Today's Crew Attendance */}
      <div className="panel" style={{ marginBottom: 24 }}>
        <div className="panel-header">
          <div className="panel-title">
            <CalendarCheck size={20} color="var(--primary)" />
            <span>Today's Live Attendance — {stats?.currentDate || formatDateIndian(new Date())}</span>
          </div>
          <button
            onClick={() => onNavigate('attendance')}
            className="btn btn-secondary btn-sm"
          >
            <span>Manage All Attendance</span>
            <ArrowUpRight size={14} />
          </button>
        </div>

        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Emp Code</th>
                <th>Employee Name</th>
                <th>Phone Number</th>
                <th>Status</th>
                <th>Shifts</th>
                <th>Start Work</th>
                <th>End Work</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>
                    Loading attendance records...
                  </td>
                </tr>
              ) : !stats?.todayAttendanceList || stats.todayAttendanceList.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>
                    No attendance records for today yet.
                  </td>
                </tr>
              ) : (
                stats.todayAttendanceList.map((att) => (
                  <tr key={att.employeeId || att.id}>
                    <td>
                      <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                        {att.employeeCode || `EMP${att.employeeId}`}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                        {att.employeeName}
                      </div>
                    </td>
                    <td>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                        {att.employeePhone || '—'}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={att.status} />
                    </td>
                    <td>
                      <span style={{
                        display: 'inline-block',
                        padding: '2px 10px',
                        borderRadius: 'var(--radius-full)',
                        background: 'rgba(245, 158, 11, 0.15)',
                        color: 'var(--primary)',
                        fontWeight: 800,
                        fontSize: '0.9rem'
                      }}>
                        {att.numberOfShifts ?? 0} {att.numberOfShifts === 1 ? 'shift' : 'shifts'}
                      </span>
                    </td>
                    <td>
                      <span style={{ color: att.formattedWorkStartTime || att.workStartTime ? 'var(--success)' : 'var(--text-dim)', fontWeight: 600 }}>
                        {att.formattedWorkStartTime || att.workStartTime || '—'}
                      </span>
                    </td>
                    <td>
                      <span style={{ color: att.formattedWorkEndTime || att.workEndTime ? 'var(--accent-blue)' : 'var(--text-dim)', fontWeight: 600 }}>
                        {att.formattedWorkEndTime || att.workEndTime || (att.formattedWorkStartTime ? 'In Progress' : '—')}
                      </span>
                    </td>
                    <td>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem', fontStyle: 'italic' }}>
                        {att.notes || '—'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Two Column Layout: Recent Activities & Shift & Salary Rules */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 24 }}>
        {/* Recent Activity Timeline */}
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">
              <Clock size={19} color="var(--primary)" />
              <span>Real-Time Electrician Activity Feed</span>
            </div>
            <button
              onClick={() => onNavigate('work-logs')}
              className="btn btn-secondary btn-sm"
            >
              <span>View Logs</span>
              <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="panel-body">
            {(!stats?.recentActivities || stats.recentActivities.length === 0) ? (
              <div style={{ textAlign: 'center', padding: '30px 0', color: 'var(--text-dim)' }}>
                No recent activity recorded yet today.
              </div>
            ) : (
              <div>
                {stats.recentActivities.map((act, idx) => {
                  const isStarted = act.activityType.toLowerCase().includes('started');
                  return (
                    <div key={idx} className="activity-item">
                      <div className={`activity-dot ${isStarted ? 'started' : 'completed'}`} />
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                            {act.employeeName}
                          </span>
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontWeight: 500 }}>
                            {act.formattedTime}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.84rem', color: isStarted ? 'var(--success)' : 'var(--accent-blue)', marginTop: 2 }}>
                          {act.activityType}
                        </div>
                        {act.details && (
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                            {act.details}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Business Summary & Quick Links */}
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">
              <FileSpreadsheet size={19} color="var(--accent-blue)" />
              <span>Shift & Salary Rules ({businessTitle})</span>
            </div>
            <button
              onClick={() => onNavigate('salary')}
              className="btn btn-secondary btn-sm"
            >
              <span>Go to Payroll</span>
            </button>
          </div>
          <div className="panel-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{
                background: 'rgba(15, 23, 42, 0.6)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '16px'
              }}>
                <div style={{ fontWeight: 700, marginBottom: 6, color: 'var(--text-primary)', fontSize: '0.92rem' }}>
                  Automated Shift-to-Salary Engine
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                  <div>• <strong>Shift Salary</strong> = Verified Monthly Shifts × Salary Per Shift</div>
                  <div>• <strong>Final Net Salary</strong> = Shift Salary + Overtime + Bonus - Advance - Deductions</div>
                  <div style={{ marginTop: 6, color: 'var(--success)', fontWeight: 600 }}>
                    Calculated strictly from database attendance and shift logs.
                  </div>
                </div>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 12
              }}>
                <div style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '14px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-dim)', fontWeight: 700 }}>
                    Current Month Wages
                  </div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', marginTop: 4 }}>
                    {formatINR(stats?.currentMonthSalary ?? 0)}
                  </div>
                </div>

                <div style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '14px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-dim)', fontWeight: 700 }}>
                    Unpaid Pending
                  </div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--danger)', marginTop: 4 }}>
                    {formatINR(stats?.pendingSalary ?? 0)}
                  </div>
                </div>
              </div>

              <div style={{
                borderTop: '1px solid var(--border-color)',
                paddingTop: 16,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>Need attendance & payroll export?</span>
                <button
                  onClick={() => onNavigate('reports')}
                  className="btn btn-primary btn-sm"
                >
                  Generate Report
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
