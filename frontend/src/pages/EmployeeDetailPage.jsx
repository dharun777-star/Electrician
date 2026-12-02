import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Briefcase,
  Banknote,
  Clock,
  Radio,
  FileText
} from 'lucide-react';
import { employeeService } from '../services/employeeService';
import { attendanceService } from '../services/attendanceService';
import { workLogService } from '../services/workLogService';
import { salaryService } from '../services/salaryService';
import StatusBadge from '../components/StatusBadge';
import LocationMap from '../components/LocationMap';
import { formatINR } from '../utils/currencyUtils';
import { formatDateIndian, formatTime12h } from '../utils/dateUtils';
import { useToast } from '../hooks/useToast';

export default function EmployeeDetailPage({ employeeId, onNavigate }) {
  const [employee, setEmployee] = useState(null);
  const [attendanceList, setAttendanceList] = useState([]);
  const [workLogs, setWorkLogs] = useState([]);
  const [salaryRecords, setSalaryRecords] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // overview, attendance, work, salary, locations

  const toast = useToast();

  useEffect(() => {
    if (!employeeId) return;

    const loadData = async () => {
      setLoading(true);
      try {
        const emp = await employeeService.getById(employeeId);
        setEmployee(emp);

        // Fetch auxiliary data safely without blocking profile display
        try {
          const att = await attendanceService.getHistory({ employeeId });
          setAttendanceList(Array.isArray(att) ? att : []);
        } catch (e) {
          console.warn('Attendance load fallback:', e);
          setAttendanceList([]);
        }

        try {
          const logs = await workLogService.getAll({ employeeId });
          setWorkLogs(Array.isArray(logs) ? logs : []);
        } catch (e) {
          console.warn('Logs load fallback:', e);
          setWorkLogs([]);
        }

        try {
          const active = await workLogService.getActiveSession(employeeId);
          setActiveSession(active || null);
        } catch (e) {
          setActiveSession(null);
        }

        try {
          const allSalaries = await salaryService.getRecords();
          setSalaryRecords((Array.isArray(allSalaries) ? allSalaries : []).filter(s => s.employeeId === Number(employeeId)));
        } catch (e) {
          setSalaryRecords([]);
        }
      } catch (err) {
        console.error('Failed to load employee profile:', err);
        toast.error('Failed to load employee details: ' + (err.message || 'Unknown error'));
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [employeeId]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
        Loading employee profile and work logs...
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="panel" style={{ textAlign: 'center', padding: 40 }}>
        <h3>Employee not found</h3>
        <button onClick={() => onNavigate('employees')} className="btn btn-secondary" style={{ marginTop: 16 }}>
          <ArrowLeft size={16} /> Back to Employees
        </button>
      </div>
    );
  }

  // Calculate quick metrics
  const totalShiftsWorked = attendanceList
    .filter(a => a.status === 'PRESENT' || a.status === 'HALF_DAY')
    .reduce((sum, a) => sum + Number(a.numberOfShifts || 0), 0);

  const presentDays = attendanceList.filter(a => a.status === 'PRESENT' || a.status === 'HALF_DAY').length;

  return (
    <div>
      {/* Back button and profile header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <button
          onClick={() => onNavigate('employees')}
          className="btn btn-secondary btn-sm"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>
        <div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>
            Employee Profile
          </span>
          <h1 style={{ fontSize: '1.6rem' }}>{employee.name} ({employee.employeeCode})</h1>
        </div>
      </div>

      {/* Hero Profile Overview Card */}
      <div className="panel" style={{ marginBottom: 24 }}>
        <div className="panel-body">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div className="user-avatar" style={{ width: 64, height: 64, fontSize: '1.6rem', fontWeight: 800 }}>
                {employee.name.charAt(0)}
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <h2 style={{ fontSize: '1.35rem' }}>{employee.name}</h2>
                  <StatusBadge status={employee.status} />
                  {activeSession ? (
                    <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <span className="live-pulse" style={{ width: 6, height: 6 }} />
                      CURRENTLY WORKING
                    </span>
                  ) : (
                    <span className="badge badge-neutral">OFF DUTY</span>
                  )}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 8, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Phone size={14} color="var(--primary)" /> {employee.phone}
                  </span>
                  {employee.email && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Mail size={14} color="var(--accent-blue)" /> {employee.email}
                    </span>
                  )}
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={14} /> Joined {formatDateIndian(employee.joiningDate)}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick KPI stats */}
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <div style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '12px 18px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-dim)', fontWeight: 700 }}>
                  Salary / Shift
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)', marginTop: 2 }}>
                  {formatINR(employee.salaryPerShift)}
                </div>
              </div>

              <div style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '12px 18px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-dim)', fontWeight: 700 }}>
                  Total Shifts Logged
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', marginTop: 2 }}>
                  {totalShiftsWorked}
                </div>
              </div>

              <div style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '12px 18px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-dim)', fontWeight: 700 }}>
                  Days Present
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--success)', marginTop: 2 }}>
                  {presentDays}
                </div>
              </div>
            </div>
          </div>

          {employee.address && (
            <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border-color)', fontSize: '0.86rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <MapPin size={16} color="var(--primary)" />
              <span>{employee.address}</span>
              {employee.emergencyContact && (
                <span style={{ marginLeft: 16, color: 'var(--text-dim)' }}>
                  (Emergency: {employee.emergencyContact})
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Tabs Switcher */}
      <div style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border-color)', marginBottom: 24, overflowX: 'auto', paddingBottom: 4 }}>
        {[
          { id: 'overview', label: 'Monthly Payroll History', icon: Banknote },
          { id: 'attendance', label: 'Attendance Records', icon: Calendar },
          { id: 'work', label: 'Work Sessions', icon: Clock },
          { id: 'locations', label: 'Recent Locations Map', icon: MapPin },
        ].map(tab => {
          const Icon = tab.icon;
          const isAct = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="btn btn-secondary btn-sm"
              style={{
                borderRadius: 'var(--radius-md) var(--radius-md) 0 0',
                borderBottom: isAct ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                background: isAct ? 'var(--bg-card)' : 'transparent',
                color: isAct ? 'var(--primary)' : 'var(--text-muted)',
                fontWeight: isAct ? 700 : 500
              }}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Monthly Payroll Summary Table */}
      {activeTab === 'overview' && (
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">
              <Banknote size={19} color="var(--primary)" />
              <span>Monthly Salary Summary</span>
            </div>
          </div>
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Total Shifts</th>
                  <th>Salary / Shift</th>
                  <th>Shift Salary</th>
                  <th>Bonus</th>
                  <th>Advance</th>
                  <th>Deduction</th>
                  <th>Final Salary</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {salaryRecords.length === 0 ? (
                  <tr>
                    <td colSpan={9} style={{ textAlign: 'center', padding: 28, color: 'var(--text-dim)' }}>
                      No salary records generated yet for this employee.
                    </td>
                  </tr>
                ) : (
                  salaryRecords.map(s => (
                    <tr key={s.id}>
                      <td style={{ fontWeight: 700 }}>{s.salaryMonth}</td>
                      <td>{s.totalShifts}</td>
                      <td>{formatINR(s.salaryPerShift)}</td>
                      <td>{formatINR(s.shiftSalary)}</td>
                      <td style={{ color: 'var(--success)' }}>+{formatINR(s.bonus)}</td>
                      <td style={{ color: 'var(--danger)' }}>-{formatINR(s.advance)}</td>
                      <td style={{ color: 'var(--danger)' }}>-{formatINR(s.deduction)}</td>
                      <td style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-main)' }}>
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
      )}

      {/* Tab 2: Attendance Records */}
      {activeTab === 'attendance' && (
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">
              <Calendar size={19} color="var(--primary)" />
              <span>Daily Attendance Log ({attendanceList.length})</span>
            </div>
          </div>
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Shifts Count</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {attendanceList.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: 28, color: 'var(--text-dim)' }}>
                      No attendance records found.
                    </td>
                  </tr>
                ) : (
                  attendanceList.map(a => (
                    <tr key={a.id || a.attendanceDate}>
                      <td style={{ fontWeight: 600 }}>{formatDateIndian(a.attendanceDate)}</td>
                      <td>
                        <StatusBadge status={a.status} />
                      </td>
                      <td style={{ fontWeight: 700 }}>{a.numberOfShifts}</td>
                      <td style={{ color: 'var(--text-dim)' }}>{a.notes || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Work Sessions */}
      {activeTab === 'work' && (
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">
              <Clock size={19} color="var(--primary)" />
              <span>Work Sessions & Durations</span>
            </div>
          </div>
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Start Time</th>
                  <th>End Time</th>
                  <th>Duration</th>
                  <th>GPS Coordinates</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {workLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: 'var(--text-dim)' }}>
                      No work sessions logged yet.
                    </td>
                  </tr>
                ) : (
                  workLogs.map(log => (
                    <tr key={log.id}>
                      <td style={{ fontWeight: 600 }}>{formatDateIndian(log.workDate)}</td>
                      <td>{formatTime12h(log.startTime)}</td>
                      <td>{formatTime12h(log.endTime)}</td>
                      <td>{log.durationMinutes ? `${Math.floor(log.durationMinutes / 60)}h ${log.durationMinutes % 60}m` : 'In Progress'}</td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {log.startLatitude ? `${log.startLatitude.toFixed(4)}, ${log.startLongitude.toFixed(4)}` : 'No GPS'}
                      </td>
                      <td>
                        <StatusBadge status={log.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Locations Map */}
      {activeTab === 'locations' && (
        <LocationMap locations={workLogs} />
      )}
    </div>
  );
}
