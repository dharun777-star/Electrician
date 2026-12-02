import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Save,
  Download,
  Filter,
  Check,
  Clock,
  Calendar,
  Layers,
  FileSpreadsheet
} from 'lucide-react';
import { attendanceService } from '../services/attendanceService';
import { employeeService } from '../services/employeeService';
import { useBusinessProfile } from '../hooks/useBusinessProfile';
import StatusBadge from '../components/StatusBadge';
import { getTodayDateString, formatDateIndian, getDayName } from '../utils/dateUtils';
import { exportToCsv } from '../utils/exportUtils';
import { useToast } from '../hooks/useToast';

// Helper to reliably format string or LocalTime into "HH:mm" for HTML time inputs
const toTimeInput = (val) => {
  if (!val) return '';
  const s = String(val).trim();
  if (s.length >= 5) {
    return s.substring(0, 5); // ensures "HH:mm"
  }
  return s;
};

export default function AttendancePage() {
  const [selectedDate, setSelectedDate] = useState(getTodayDateString());
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('daily'); // 'daily' or 'history'
  
  // History filter states
  const [historyList, setHistoryList] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyEmployeeId, setHistoryEmployeeId] = useState('');
  const [historyStartDate, setHistoryStartDate] = useState('');
  const [historyEndDate, setHistoryEndDate] = useState('');
  const [historyStatus, setHistoryStatus] = useState('');
  const [employees, setEmployees] = useState([]);

  const { profile } = useBusinessProfile();
  const toast = useToast();

  const businessTitle = profile?.businessName || 'R. NIPEKSHA';
  const ownerTitle = profile?.ownerName || 'J. RAJAMANICKAM';

  const fetchDailyAttendance = async (date) => {
    setLoading(true);
    try {
      const data = await attendanceService.getByDate(date);
      // Normalize times so HTML <input type="time"> reads HH:mm cleanly,
      // and ensure PRESENT / HALF_DAY rows always have appropriate default times if blank
      const normalized = (data || []).map(r => {
        const isOff = r.status === 'ABSENT' || r.status === 'LEAVE';
        let sTime = isOff ? '' : (r.workStartTime ? toTimeInput(r.workStartTime) : (r.status === 'PRESENT' || r.status === 'HALF_DAY' ? '08:30' : ''));
        let eTime = isOff ? '' : (r.workEndTime ? toTimeInput(r.workEndTime) : (r.status === 'PRESENT' ? '17:30' : r.status === 'HALF_DAY' ? '13:00' : ''));

        return {
          ...r,
          workStartTime: sTime,
          workEndTime: eTime,
          numberOfShifts: r.numberOfShifts ?? (r.status === 'PRESENT' ? 1.0 : r.status === 'HALF_DAY' ? 0.5 : 0.0)
        };
      });
      setAttendanceRecords(normalized);
    } catch (err) {
      toast.error('Failed to load attendance for selected date.');
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    setHistoryLoading(true);
    try {
      const data = await attendanceService.getHistory({
        employeeId: historyEmployeeId || undefined,
        startDate: historyStartDate || undefined,
        endDate: historyEndDate || undefined
      });
      setHistoryList(data || []);
    } catch (err) {
      toast.error('Failed to load attendance history.');
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    fetchDailyAttendance(selectedDate);
    employeeService.getAll().then(res => setEmployees(res || []));
  }, [selectedDate]);

  useEffect(() => {
    if (activeTab === 'history') {
      fetchHistory();
    }
  }, [activeTab, historyEmployeeId, historyStartDate, historyEndDate]);

  const handlePrevDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() - 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleNextDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  // Helper to calculate hours between two "HH:mm" time strings
  const getWorkHoursDisplay = (startTime, endTime) => {
    if (!startTime || !endTime) return null;
    try {
      const [sh, sm] = startTime.split(':').map(Number);
      const [eh, em] = endTime.split(':').map(Number);
      if (isNaN(sh) || isNaN(sm) || isNaN(eh) || isNaN(em)) return null;
      let totalMins = (eh * 60 + em) - (sh * 60 + sm);
      if (totalMins < 0) totalMins += 24 * 60; // handles overnight
      const h = Math.floor(totalMins / 60);
      const m = totalMins % 60;
      return `${h}h ${m > 0 ? m + 'm' : ''}`;
    } catch (e) {
      return null;
    }
  };

  const handleStatusChange = (index, newStatus) => {
    const updated = [...attendanceRecords];
    let shifts = 1.0;
    let sTime = toTimeInput(updated[index].workStartTime);
    let eTime = toTimeInput(updated[index].workEndTime);

    if (newStatus === 'PRESENT') {
      shifts = 1.0;
      if (!sTime) sTime = '08:30';
      if (!eTime || eTime === '13:00') eTime = '17:30';
    } else if (newStatus === 'HALF_DAY') {
      shifts = 0.5;
      if (!sTime) sTime = '08:30';
      if (!eTime || eTime === '17:30') eTime = '13:00';
    } else if (newStatus === 'ABSENT' || newStatus === 'LEAVE') {
      shifts = 0.0;
      sTime = '';
      eTime = '';
    }

    updated[index] = {
      ...updated[index],
      status: newStatus,
      numberOfShifts: shifts,
      workStartTime: sTime,
      workEndTime: eTime
    };
    setAttendanceRecords(updated);
  };

  // Quick preset helper for a single employee row
  const handleApplyPreset = (index, presetType) => {
    const updated = [...attendanceRecords];
    const currentStart = toTimeInput(updated[index].workStartTime) || '08:30';

    if (presetType === 'FULL_DAY') {
      updated[index] = {
        ...updated[index],
        status: 'PRESENT',
        numberOfShifts: 1.0,
        workStartTime: currentStart,
        workEndTime: '17:30'
      };
    } else if (presetType === 'HALF_DAY_AM') {
      updated[index] = {
        ...updated[index],
        status: 'HALF_DAY',
        numberOfShifts: 0.5,
        workStartTime: '08:30',
        workEndTime: '13:00'
      };
    } else if (presetType === 'HALF_DAY_PM') {
      updated[index] = {
        ...updated[index],
        status: 'HALF_DAY',
        numberOfShifts: 0.5,
        workStartTime: '13:00',
        workEndTime: '17:30'
      };
    } else if (presetType === 'ABSENT') {
      updated[index] = {
        ...updated[index],
        status: 'ABSENT',
        numberOfShifts: 0.0,
        workStartTime: '',
        workEndTime: ''
      };
    } else if (presetType === 'LEAVE') {
      updated[index] = {
        ...updated[index],
        status: 'LEAVE',
        numberOfShifts: 0.0,
        workStartTime: '',
        workEndTime: ''
      };
    }
    setAttendanceRecords(updated);
  };

  const handleShiftChange = (index, val) => {
    const updated = [...attendanceRecords];
    const parsed = Math.max(0, parseFloat(val) || 0);
    updated[index] = {
      ...updated[index],
      numberOfShifts: parsed
    };
    setAttendanceRecords(updated);
  };

  const handleTimeChange = (index, field, val) => {
    const updated = [...attendanceRecords];
    updated[index] = {
      ...updated[index],
      [field]: val
    };
    setAttendanceRecords(updated);
  };

  const handleNotesChange = (index, val) => {
    const updated = [...attendanceRecords];
    updated[index] = {
      ...updated[index],
      notes: val
    };
    setAttendanceRecords(updated);
  };

  const handleMarkAllFullDay = () => {
    const updated = attendanceRecords.map(rec => ({
      ...rec,
      status: 'PRESENT',
      numberOfShifts: 1.0,
      workStartTime: '08:30',
      workEndTime: '17:30'
    }));
    setAttendanceRecords(updated);
    toast.info('Marked all crew as PRESENT (Full Day: 08:30 AM – 05:30 PM).');
  };

  const handleMarkAllHalfDayAm = () => {
    const updated = attendanceRecords.map(rec => ({
      ...rec,
      status: 'HALF_DAY',
      numberOfShifts: 0.5,
      workStartTime: '08:30',
      workEndTime: '13:00'
    }));
    setAttendanceRecords(updated);
    toast.info('Marked all crew as HALF DAY (Morning: 08:30 AM – 01:00 PM).');
  };

  const handleSaveBatch = async () => {
    setSaving(true);
    try {
      // Clean and sanitize records: convert empty strings to null so Jackson deserializes properly
      const sanitized = attendanceRecords.map(rec => {
        const isAbsentOrLeave = rec.status === 'ABSENT' || rec.status === 'LEAVE';
        const sTime = isAbsentOrLeave ? null : (rec.workStartTime ? toTimeInput(rec.workStartTime) : null);
        let eTime = isAbsentOrLeave ? null : (rec.workEndTime ? toTimeInput(rec.workEndTime) : null);

        // Ensure active PRESENT row always has end time
        if (!isAbsentOrLeave && rec.status === 'PRESENT' && !eTime) {
          eTime = '17:30';
        } else if (!isAbsentOrLeave && rec.status === 'HALF_DAY' && !eTime) {
          eTime = '13:00';
        }

        let shifts = typeof rec.numberOfShifts === 'number' ? rec.numberOfShifts : parseFloat(rec.numberOfShifts);
        if (isNaN(shifts)) {
          shifts = rec.status === 'PRESENT' ? 1.0 : (rec.status === 'HALF_DAY' ? 0.5 : 0.0);
        }

        return {
          ...rec,
          numberOfShifts: shifts,
          workStartTime: sTime,
          workEndTime: eTime,
          notes: rec.notes ? rec.notes.trim() : ''
        };
      });

      await attendanceService.saveBulk({
        attendanceDate: selectedDate,
        records: sanitized
      });
      toast.success('Attendance records & work hours saved successfully for ' + formatDateIndian(selectedDate));
      fetchDailyAttendance(selectedDate);
    } catch (err) {
      toast.error(err.message || 'Failed to save attendance records.');
    } finally {
      setSaving(false);
    }
  };

  // Filter history records client-side by status if selected
  const filteredHistory = historyList.filter(rec => {
    if (!historyStatus) return true;
    return rec.status === historyStatus;
  });

  // Calculate summary metrics for history
  const historyTotalShifts = filteredHistory.reduce((sum, r) => sum + (parseFloat(r.numberOfShifts) || 0), 0);
  const historyPresentCount = filteredHistory.filter(r => r.status === 'PRESENT').length;
  const historyHalfDayCount = filteredHistory.filter(r => r.status === 'HALF_DAY').length;
  const historyAbsentCount = filteredHistory.filter(r => r.status === 'ABSENT').length;
  const historyLeaveCount = filteredHistory.filter(r => r.status === 'LEAVE').length;

  const handleExportCsv = () => {
    const isHistory = activeTab === 'history';
    const dataToExport = isHistory ? filteredHistory : attendanceRecords;

    const headers = [
      'Company',
      'Owner',
      'Date',
      'Day',
      'Employee Code',
      'Employee Name',
      'Phone',
      'Status',
      'Shifts Worked',
      'Work Start Time',
      'Work End Time',
      'Notes'
    ];

    const rows = dataToExport.map(r => [
      businessTitle,
      ownerTitle,
      formatDateIndian(r.attendanceDate),
      r.dayOfWeek || getDayName(r.attendanceDate),
      r.employeeCode || `EMP${r.employeeId}`,
      r.employeeName,
      r.employeePhone || '',
      r.status,
      r.numberOfShifts,
      r.formattedWorkStartTime || r.workStartTime || '',
      r.formattedWorkEndTime || r.workEndTime || '',
      r.notes || ''
    ]);

    exportToCsv(`${businessTitle.replace(/\s+/g, '_')}_Attendance_${selectedDate}`, headers, rows);
    toast.success('Attendance records exported to CSV.');
  };

  return (
    <div>
      {/* Top Banner */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16,
        marginBottom: 20
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
            <span style={{ fontSize: '0.76rem', color: 'var(--primary)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {businessTitle} • Owner: {ownerTitle}
            </span>
          </div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: 4 }}>Crew Attendance System</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Batch shift allocation, check-in/out times, and verified attendance history
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            onClick={handleExportCsv}
            className="btn btn-secondary"
            title="Download CSV report"
          >
            <Download size={16} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: 8,
        borderBottom: '1px solid var(--border-color)',
        marginBottom: 20
      }}>
        <button
          onClick={() => setActiveTab('daily')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'daily' ? '3px solid var(--primary)' : '3px solid transparent',
            color: activeTab === 'daily' ? 'var(--primary)' : 'var(--text-muted)',
            fontWeight: 700,
            fontSize: '0.95rem',
            padding: '10px 18px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}
        >
          <CalendarCheck size={18} />
          <span>Daily Attendance</span>
        </button>
        <button
          onClick={() => setActiveTab('history')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'history' ? '3px solid var(--primary)' : '3px solid transparent',
            color: activeTab === 'history' ? 'var(--primary)' : 'var(--text-muted)',
            fontWeight: 700,
            fontSize: '0.95rem',
            padding: '10px 18px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}
        >
          <Clock size={18} />
          <span>Attendance History & Summary</span>
        </button>
      </div>

      {/* TAB 1: DAILY ATTENDANCE */}
      {activeTab === 'daily' && (
        <>
          {/* Date Picker Bar */}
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
                  onClick={handlePrevDay}
                  className="btn btn-secondary btn-sm"
                  title="Previous Day"
                >
                  <ChevronLeft size={16} />
                </button>
                <div style={{ position: 'relative' }}>
                  <input
                    type="date"
                    className="form-input"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    style={{ fontWeight: 700, fontSize: '0.95rem', width: 170 }}
                  />
                </div>
                <button
                  onClick={handleNextDay}
                  className="btn btn-secondary btn-sm"
                  title="Next Day"
                >
                  <ChevronRight size={16} />
                </button>
                <button
                  onClick={() => setSelectedDate(getTodayDateString())}
                  className="btn btn-secondary btn-sm"
                >
                  Today
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <div style={{ fontSize: '0.92rem', color: 'var(--text-main)', fontWeight: 700, marginRight: 6 }}>
                  {formatDateIndian(selectedDate)} ({getDayName(selectedDate)})
                </div>
                <button
                  onClick={handleMarkAllFullDay}
                  className="btn btn-secondary btn-sm"
                  title="Mark all as PRESENT (8:30 AM – 5:30 PM)"
                >
                  <Check size={15} color="var(--success)" />
                  <span>All Full Day</span>
                </button>
                <button
                  onClick={handleMarkAllHalfDayAm}
                  className="btn btn-secondary btn-sm"
                  title="Mark all as HALF DAY (8:30 AM – 1:00 PM)"
                >
                  <Clock size={15} color="var(--warning)" />
                  <span>All Half Day</span>
                </button>
                <button
                  onClick={handleSaveBatch}
                  className="btn btn-primary btn-sm"
                  disabled={saving}
                >
                  <Save size={16} />
                  <span>{saving ? 'Saving...' : 'Save All Changes'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Daily Table */}
          <div className="panel">
            <div className="panel-header">
              <div className="panel-title">
                <CalendarCheck size={19} color="var(--primary)" />
                <span>Attendance for {formatDateIndian(selectedDate)} ({attendanceRecords.length} Electricians)</span>
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Total shifts today:{' '}
                <strong style={{ color: 'var(--primary)' }}>
                  {attendanceRecords.reduce((sum, r) => sum + (parseFloat(r.numberOfShifts) || 0), 0)} shifts
                </strong>
              </div>
            </div>

            <div className="table-responsive">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Emp Code</th>
                    <th>Employee Name</th>
                    <th style={{ width: 160 }}>Category / Status</th>
                    <th style={{ width: 85 }}>Shifts</th>
                    <th style={{ width: 110 }}>Start Time</th>
                    <th style={{ width: 110 }}>End Time</th>
                    <th style={{ width: 100 }}>Duration</th>
                    <th>Quick Presets</th>
                    <th>Job Site Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                        Loading attendance records...
                      </td>
                    </tr>
                  ) : attendanceRecords.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                        No active employees found.
                      </td>
                    </tr>
                  ) : (
                    attendanceRecords.map((record, index) => {
                      const isOff = record.status === 'ABSENT' || record.status === 'LEAVE';
                      const hours = !isOff ? getWorkHoursDisplay(record.workStartTime, record.workEndTime) : null;

                      return (
                        <tr key={record.employeeId || index}>
                          <td>
                            <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                              {record.employeeCode || `EMP${record.employeeId}`}
                            </span>
                          </td>
                          <td>
                            <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                              {record.employeeName}
                            </div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              {record.employeePhone || '—'}
                            </div>
                          </td>
                          <td>
                            <select
                              className="form-select form-select-sm"
                              value={record.status || 'PRESENT'}
                              onChange={(e) => handleStatusChange(index, e.target.value)}
                              style={{
                                fontWeight: 700,
                                borderColor: record.status === 'PRESENT' ? 'var(--success)' :
                                             record.status === 'HALF_DAY' ? 'var(--warning)' :
                                             record.status === 'ABSENT' ? 'var(--danger)' : 'var(--accent-blue)'
                              }}
                            >
                              <option value="PRESENT">PRESENT (Full Day)</option>
                              <option value="HALF_DAY">HALF DAY (0.5)</option>
                              <option value="ABSENT">ABSENT (0.0)</option>
                              <option value="LEAVE">LEAVE (0.0)</option>
                            </select>
                          </td>
                          <td>
                            <input
                              type="number"
                              step="0.5"
                              min="0"
                              className="form-input form-input-sm"
                              value={record.numberOfShifts ?? (record.status === 'PRESENT' ? 1.0 : record.status === 'HALF_DAY' ? 0.5 : 0.0)}
                              onChange={(e) => handleShiftChange(index, e.target.value)}
                              style={{ width: 65, textAlign: 'center', fontWeight: 700 }}
                            />
                          </td>
                          <td>
                            <input
                              type="time"
                              step="60"
                              className="form-input form-input-sm"
                              disabled={isOff}
                              placeholder={isOff ? '—' : '08:30'}
                              value={isOff ? '' : toTimeInput(record.workStartTime)}
                              onChange={(e) => handleTimeChange(index, 'workStartTime', e.target.value)}
                              style={{
                                width: 105,
                                fontSize: '0.82rem',
                                fontWeight: 600,
                                opacity: isOff ? 0.4 : 1,
                                cursor: isOff ? 'not-allowed' : 'auto'
                              }}
                              title={isOff ? 'Times not applicable for Absent/Leave' : 'Work Start Time'}
                            />
                          </td>
                          <td>
                            <input
                              type="time"
                              step="60"
                              className="form-input form-input-sm"
                              disabled={isOff}
                              placeholder={isOff ? '—' : '17:30'}
                              value={isOff ? '' : toTimeInput(record.workEndTime)}
                              onChange={(e) => handleTimeChange(index, 'workEndTime', e.target.value)}
                              style={{
                                width: 105,
                                fontSize: '0.82rem',
                                fontWeight: 600,
                                opacity: isOff ? 0.4 : 1,
                                cursor: isOff ? 'not-allowed' : 'auto'
                              }}
                              title={isOff ? 'Times not applicable for Absent/Leave' : 'Work End Time'}
                            />
                          </td>
                          <td>
                            {isOff ? (
                              <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>Off</span>
                            ) : hours ? (
                              <span style={{
                                display: 'inline-block',
                                padding: '2px 6px',
                                borderRadius: 4,
                                background: 'rgba(16, 185, 129, 0.15)',
                                color: 'var(--success)',
                                fontWeight: 700,
                                fontSize: '0.75rem'
                              }}>
                                {hours}
                              </span>
                            ) : (
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Not set</span>
                            )}
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                onClick={() => handleApplyPreset(index, 'FULL_DAY')}
                                className="btn btn-secondary btn-sm"
                                style={{ padding: '2px 6px', fontSize: '0.72rem', height: 24 }}
                                title="Full Day: 8:30 AM to 5:30 PM (1.0 Shift)"
                              >
                                Full (8:30-5:30)
                              </button>
                              <button
                                type="button"
                                onClick={() => handleApplyPreset(index, 'HALF_DAY_AM')}
                                className="btn btn-secondary btn-sm"
                                style={{ padding: '2px 6px', fontSize: '0.72rem', height: 24 }}
                                title="Half Day Morning: 8:30 AM to 1:00 PM (0.5 Shift)"
                              >
                                Half AM (8:30-1:00)
                              </button>
                              <button
                                type="button"
                                onClick={() => handleApplyPreset(index, 'HALF_DAY_PM')}
                                className="btn btn-secondary btn-sm"
                                style={{ padding: '2px 6px', fontSize: '0.72rem', height: 24 }}
                                title="Half Day Afternoon: 1:00 PM to 5:30 PM (0.5 Shift)"
                              >
                                Half PM (1:00-5:30)
                              </button>
                            </div>
                          </td>
                          <td>
                            <input
                              type="text"
                              className="form-input form-input-sm"
                              placeholder="Site notes..."
                              value={record.notes || ''}
                              onChange={(e) => handleNotesChange(index, e.target.value)}
                              style={{ minWidth: 130 }}
                            />
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div style={{
              padding: '16px 20px',
              borderTop: '1px solid var(--border-color)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Tip: Changes here directly update employee monthly shift tallies and wage calculations.
              </span>
              <button
                onClick={handleSaveBatch}
                className="btn btn-primary"
                disabled={saving}
              >
                <Save size={16} />
                <span>{saving ? 'Saving...' : 'Save All Changes'}</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* TAB 2: ATTENDANCE HISTORY & SUMMARY */}
      {activeTab === 'history' && (
        <div>
          {/* History Filter Bar */}
          <div className="panel" style={{ padding: '16px 20px', marginBottom: 20 }}>
            <div className="filter-bar" style={{ margin: 0 }}>
              <div style={{ width: 220 }}>
                <label className="form-label" style={{ fontSize: '0.78rem' }}>Filter by Employee</label>
                <select
                  className="form-select"
                  value={historyEmployeeId}
                  onChange={(e) => setHistoryEmployeeId(e.target.value)}
                >
                  <option value="">All Electricians</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.name} ({emp.phone || emp.employeeCode})</option>
                  ))}
                </select>
              </div>

              <div style={{ width: 150 }}>
                <label className="form-label" style={{ fontSize: '0.78rem' }}>From Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={historyStartDate}
                  onChange={(e) => setHistoryStartDate(e.target.value)}
                />
              </div>

              <div style={{ width: 150 }}>
                <label className="form-label" style={{ fontSize: '0.78rem' }}>To Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={historyEndDate}
                  onChange={(e) => setHistoryEndDate(e.target.value)}
                />
              </div>

              <div style={{ width: 160 }}>
                <label className="form-label" style={{ fontSize: '0.78rem' }}>Status</label>
                <select
                  className="form-select"
                  value={historyStatus}
                  onChange={(e) => setHistoryStatus(e.target.value)}
                >
                  <option value="">All Statuses</option>
                  <option value="PRESENT">PRESENT</option>
                  <option value="HALF_DAY">HALF DAY</option>
                  <option value="ABSENT">ABSENT</option>
                  <option value="LEAVE">LEAVE</option>
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
                <button
                  type="button"
                  onClick={fetchHistory}
                  className="btn btn-secondary"
                >
                  <Filter size={16} />
                  <span>Filter</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHistoryEmployeeId('');
                    setHistoryStartDate('');
                    setHistoryEndDate('');
                    setHistoryStatus('');
                  }}
                  className="btn btn-secondary"
                  title="Reset filters"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Monthly Attendance Summary Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 14,
            marginBottom: 20
          }}>
            <div style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '14px 18px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-dim)', fontWeight: 700, textTransform: 'uppercase' }}>
                Working Days
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)', marginTop: 4 }}>
                {filteredHistory.length}
              </div>
            </div>

            <div style={{
              background: 'var(--bg-card)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              borderRadius: 'var(--radius-md)',
              padding: '14px 18px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '0.76rem', color: 'var(--success)', fontWeight: 700, textTransform: 'uppercase' }}>
                Present
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--success)', marginTop: 4 }}>
                {historyPresentCount}
              </div>
            </div>

            <div style={{
              background: 'var(--bg-card)',
              border: '1px solid rgba(245, 158, 11, 0.25)',
              borderRadius: 'var(--radius-md)',
              padding: '14px 18px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '0.76rem', color: 'var(--warning)', fontWeight: 700, textTransform: 'uppercase' }}>
                Half Day
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--warning)', marginTop: 4 }}>
                {historyHalfDayCount}
              </div>
            </div>

            <div style={{
              background: 'var(--bg-card)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              borderRadius: 'var(--radius-md)',
              padding: '14px 18px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '0.76rem', color: 'var(--danger)', fontWeight: 700, textTransform: 'uppercase' }}>
                Absent
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--danger)', marginTop: 4 }}>
                {historyAbsentCount}
              </div>
            </div>

            <div style={{
              background: 'var(--bg-card)',
              border: '1px solid rgba(14, 165, 233, 0.25)',
              borderRadius: 'var(--radius-md)',
              padding: '14px 18px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '0.76rem', color: 'var(--accent-blue)', fontWeight: 700, textTransform: 'uppercase' }}>
                Leave
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--accent-blue)', marginTop: 4 }}>
                {historyLeaveCount}
              </div>
            </div>

            <div style={{
              background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.15) 0%, rgba(217, 119, 6, 0.08) 100%)',
              border: '1px solid rgba(245, 158, 11, 0.4)',
              borderRadius: 'var(--radius-md)',
              padding: '14px 18px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '0.76rem', color: 'var(--primary)', fontWeight: 800, textTransform: 'uppercase' }}>
                Total Shifts
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--primary)', marginTop: 4 }}>
                {historyTotalShifts}
              </div>
            </div>
          </div>

          {/* History Table */}
          <div className="panel">
            <div className="panel-header">
              <div className="panel-title">
                <FileSpreadsheet size={19} color="var(--primary)" />
                <span>Attendance Log ({filteredHistory.length} records)</span>
              </div>
            </div>

            <div className="table-responsive">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Day</th>
                    <th>Employee Name</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th>Shifts</th>
                    <th>Start Time</th>
                    <th>End Time</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {historyLoading ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                        Loading attendance history...
                      </td>
                    </tr>
                  ) : filteredHistory.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                        No attendance records found matching filters.
                      </td>
                    </tr>
                  ) : (
                    filteredHistory.map((rec, i) => (
                      <tr key={rec.id || i}>
                        <td>
                          <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                            {formatDateIndian(rec.attendanceDate)}
                          </span>
                        </td>
                        <td>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                            {rec.dayOfWeek || getDayName(rec.attendanceDate)}
                          </span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                            {rec.employeeName}
                          </div>
                        </td>
                        <td>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                            {rec.employeePhone || '—'}
                          </span>
                        </td>
                        <td>
                          <StatusBadge status={rec.status} />
                        </td>
                        <td>
                          <span style={{
                            display: 'inline-block',
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-full)',
                            background: 'rgba(245, 158, 11, 0.15)',
                            color: 'var(--primary)',
                            fontWeight: 800,
                            fontSize: '0.88rem'
                          }}>
                            {rec.numberOfShifts ?? 0}
                          </span>
                        </td>
                        <td>
                          <span style={{ color: (rec.status !== 'ABSENT' && rec.status !== 'LEAVE' && (rec.formattedWorkStartTime || rec.workStartTime)) ? 'var(--success)' : 'var(--text-dim)', fontWeight: 600 }}>
                            {(rec.status === 'ABSENT' || rec.status === 'LEAVE') ? '—' : (rec.formattedWorkStartTime || rec.workStartTime || '—')}
                          </span>
                        </td>
                        <td>
                          <span style={{ color: (rec.status !== 'ABSENT' && rec.status !== 'LEAVE' && (rec.formattedWorkEndTime || rec.workEndTime)) ? 'var(--accent-blue)' : 'var(--text-dim)', fontWeight: 600 }}>
                            {(rec.status === 'ABSENT' || rec.status === 'LEAVE') ? '—' : (rec.formattedWorkEndTime || rec.workEndTime || '—')}
                          </span>
                        </td>
                        <td>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem', fontStyle: 'italic' }}>
                            {rec.notes || '—'}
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
      )}
    </div>
  );
}
