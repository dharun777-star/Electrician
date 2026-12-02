import React, { useState, useEffect } from 'react';
import { Calendar, CalendarCheck, Clock, Award } from 'lucide-react';
import { attendanceService } from '../services/attendanceService';
import StatusBadge from '../components/StatusBadge';
import { formatDateIndian } from '../utils/dateUtils';
import { useToast } from '../hooks/useToast';

export default function EmployeeAttendancePage() {
  const [attendanceList, setAttendanceList] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const data = await attendanceService.getMyAttendance();
      setAttendanceList(data || []);
    } catch (err) {
      toast.error('Failed to load your attendance history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  const totalShifts = attendanceList
    .filter(a => a.status === 'PRESENT' || a.status === 'HALF_DAY')
    .reduce((sum, a) => sum + Number(a.numberOfShifts || 0), 0);

  const presentDays = attendanceList.filter(a => a.status === 'PRESENT' || a.status === 'HALF_DAY').length;

  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: '1.65rem', marginBottom: 4 }}>My Attendance & Shifts</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
          Personal record of working days, shifts logged, and attendance statuses
        </p>
      </div>

      {/* KPI Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14, marginBottom: 20 }}>
        <div className="stat-card">
          <span className="stat-title">Days Present</span>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{presentDays}</div>
          <span className="stat-subtext">Verified attendance</span>
        </div>

        <div className="stat-card">
          <span className="stat-title">Total Shifts Completed</span>
          <div className="stat-value" style={{ color: 'var(--primary)' }}>{totalShifts}</div>
          <span className="stat-subtext">Sum of shifts</span>
        </div>
      </div>

      {/* Attendance History Table */}
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <CalendarCheck size={18} color="var(--primary)" />
            <span>Attendance History ({attendanceList.length})</span>
          </div>
        </div>

        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Status</th>
                <th>Shifts</th>
                <th>Start Time</th>
                <th>End Time</th>
                <th>Site Notes</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    Loading your attendance...
                  </td>
                </tr>
              ) : attendanceList.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    No attendance records logged yet.
                  </td>
                </tr>
              ) : (
                attendanceList.map(a => {
                  const isOff = a.status === 'ABSENT' || a.status === 'LEAVE';
                  return (
                    <tr key={a.id || a.attendanceDate}>
                      <td style={{ fontWeight: 600 }}>{formatDateIndian(a.attendanceDate)}</td>
                      <td><StatusBadge status={a.status} /></td>
                      <td style={{ fontWeight: 800, color: 'var(--text-primary)' }}>{a.numberOfShifts}</td>
                      <td>
                        <span style={{ color: !isOff && (a.formattedWorkStartTime || a.workStartTime) ? 'var(--success)' : 'var(--text-dim)', fontWeight: 600 }}>
                          {isOff ? '—' : (a.formattedWorkStartTime || a.workStartTime || '—')}
                        </span>
                      </td>
                      <td>
                        <span style={{ color: !isOff && (a.formattedWorkEndTime || a.workEndTime) ? 'var(--accent-blue)' : 'var(--text-dim)', fontWeight: 600 }}>
                          {isOff ? '—' : (a.formattedWorkEndTime || a.workEndTime || '—')}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>{a.notes || '—'}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
