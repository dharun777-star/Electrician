import React, { useState, useEffect } from 'react';
import {
  Zap,
  Play,
  Square,
  Clock,
  Calendar,
  Banknote,
  MapPin,
  CheckCircle,
  Briefcase,
  UserCheck,
  ChevronRight,
  ShieldCheck,
  Check
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { dashboardService } from '../services/dashboardService';
import { workLogService } from '../services/workLogService';
import { attendanceService } from '../services/attendanceService';
import { useBusinessProfile } from '../hooks/useBusinessProfile';
import { useAuth } from '../hooks/useAuth';
import { useGeolocation } from '../hooks/useGeolocation';
import { useToast } from '../hooks/useToast';
import { formatINR } from '../utils/currencyUtils';
import { formatDateIndian, getDayName, formatTime12h } from '../utils/dateUtils';
import Modal from '../components/Modal';

export default function EmployeeDashboard({ onNavigate }) {
  const [summary, setSummary] = useState(null);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // End work modal
  const [endWorkModalOpen, setEndWorkModalOpen] = useState(false);
  const [shiftsWorked, setShiftsWorked] = useState('1.0');
  const [jobNotes, setJobNotes] = useState('');

  const { user } = useAuth();
  const { profile } = useBusinessProfile();
  const { getCurrentPosition } = useGeolocation();
  const toast = useToast();

  const businessTitle = profile?.businessName || 'R. NIPEKSHA';
  const ownerTitle = profile?.ownerName || 'J. RAJAMANICKAM';

  const fetchDashboardData = async () => {
    try {
      const [summaryData, todayAttData] = await Promise.all([
        dashboardService.getEmployeeSummary(),
        attendanceService.getMyToday().catch(() => null)
      ]);
      setSummary(summaryData);
      setTodayAttendance(todayAttData);
    } catch (err) {
      toast.error('Failed to load employee dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    const clockTimer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(clockTimer);
  }, []);

  const handleStartWork = async () => {
    setActionLoading(true);
    try {
      toast.info('Requesting device GPS permission to record work start location...');
      let pos = { latitude: null, longitude: null };
      try {
        pos = await getCurrentPosition();
      } catch (locErr) {
        toast.error(locErr.message || 'Location permission is required to start work.');
        setActionLoading(false);
        return;
      }

      await workLogService.startWork({
        latitude: pos.latitude,
        longitude: pos.longitude,
        notes: 'Checked in from mobile dashboard'
      });

      toast.success('Work session started! GPS coordinates & Start Time recorded.');
      fetchDashboardData();
    } catch (err) {
      toast.error(err.message || 'Failed to start work session.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenEndWorkModal = () => {
    const currentShifts = todayAttendance?.numberOfShifts ?? summary?.todayShifts ?? 1.0;
    setShiftsWorked(String(currentShifts > 0 ? currentShifts : 1.0));
    setJobNotes('');
    setEndWorkModalOpen(true);
  };

  const handleConfirmEndWork = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      toast.info('Acquiring end location GPS...');
      let pos = { latitude: null, longitude: null };
      try {
        pos = await getCurrentPosition();
      } catch (locErr) {
        console.warn('GPS not acquired on end work:', locErr);
      }

      await workLogService.endWork({
        latitude: pos.latitude,
        longitude: pos.longitude,
        shiftsWorked: Number(shiftsWorked),
        notes: jobNotes || 'Work completed successfully'
      });

      setEndWorkModalOpen(false);
      toast.success('Work session completed! End Time and shifts logged.');
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      fetchDashboardData();
    } catch (err) {
      toast.error(err.message || 'Failed to complete work session.');
    } finally {
      setActionLoading(false);
    }
  };

  const formattedLiveTime = currentTime.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });

  const isWorking = summary?.isWorking;
  const activeSession = summary?.activeSession;
  const employeeName = user?.employeeName || summary?.employeeName || 'Electrician';

  // Format date and day in Asia/Kolkata
  const todayDay = getDayName(currentTime);
  const todayDate = currentTime.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });

  // Display fields for today's attendance
  const displayStatus = todayAttendance?.status || (isWorking ? 'PRESENT' : 'NOT CHECKED IN');
  const displayShifts = todayAttendance?.numberOfShifts ?? summary?.todayShifts ?? (isWorking ? 1.0 : 0);
  const displayStartTime = todayAttendance?.formattedWorkStartTime || todayAttendance?.workStartTime ||
                          (activeSession?.startTime ? formatTime12h(activeSession.startTime) : '—');
  const displayEndTime = todayAttendance?.formattedWorkEndTime || todayAttendance?.workEndTime ||
                        (isWorking ? 'In Progress' : '—');

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      {/* Company & Employee Identity Banner (Matching Section 5) */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.9) 0%, rgba(15, 23, 42, 0.95) 100%)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        padding: '24px 22px',
        marginBottom: 20,
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          top: -20,
          right: -20,
          width: 140,
          height: 140,
          background: 'radial-gradient(circle, rgba(245, 158, 11, 0.15) 0%, transparent 70%)',
          borderRadius: '50%',
          pointerEvents: 'none'
        }} />

        {/* Company Title */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
              <Zap size={16} fill="var(--primary)" color="var(--primary)" />
              <span style={{ fontSize: '0.74rem', color: 'var(--primary)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Electrician Workforce
              </span>
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--text-main)', letterSpacing: '0.03em', margin: 0 }}>
              {businessTitle}
            </h2>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, marginTop: 2 }}>
              Owner: <strong style={{ color: 'var(--text-primary)' }}>{ownerTitle}</strong>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--accent-blue)' }}>
              {todayDay}
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-main)', fontWeight: 600 }}>
              {todayDate}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: 2 }}>
              {formattedLiveTime}
            </div>
          </div>
        </div>

        {/* Employee Greeting & ID */}
        <div style={{
          padding: '12px 16px',
          background: 'rgba(15, 23, 42, 0.6)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>
              Employee Name
            </div>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)' }}>
              {employeeName}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 10px',
              borderRadius: 'var(--radius-full)',
              background: isWorking ? 'rgba(16, 185, 129, 0.15)' : 'rgba(100, 116, 139, 0.15)',
              color: isWorking ? 'var(--success)' : 'var(--text-muted)',
              fontSize: '0.82rem',
              fontWeight: 700
            }}>
              <span className={`activity-dot ${isWorking ? 'started' : ''}`} style={{ width: 8, height: 8, background: isWorking ? 'var(--success)' : 'var(--text-dim)' }} />
              {isWorking ? 'WORKING ON SITE' : 'OFF DUTY'}
            </span>
          </div>
        </div>
      </div>

      {/* TODAY'S ATTENDANCE MODULE (Exact Section 5 Layout) */}
      <div className="panel" style={{ marginBottom: 20 }}>
        <div className="panel-header">
          <div className="panel-title">
            <CalendarCheck size={19} color="var(--primary)" />
            <span>Today's Attendance Status</span>
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
            Asia/Kolkata
          </div>
        </div>

        <div className="panel-body">
          {/* Attendance 4-box Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
            marginBottom: 18
          }}>
            <div style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '14px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '0.74rem', textTransform: 'uppercase', color: 'var(--text-dim)', fontWeight: 700 }}>
                Today's Attendance
              </div>
              <div style={{
                fontSize: '1.25rem',
                fontWeight: 900,
                marginTop: 6,
                color: displayStatus === 'PRESENT' ? 'var(--success)' :
                       displayStatus === 'HALF_DAY' ? 'var(--warning)' : 'var(--text-muted)'
              }}>
                {displayStatus}
              </div>
            </div>

            <div style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '14px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '0.74rem', textTransform: 'uppercase', color: 'var(--text-dim)', fontWeight: 700 }}>
                Logged Shifts
              </div>
              <div style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--primary)', marginTop: 4 }}>
                {displayShifts} <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-dim)' }}>shifts</span>
              </div>
            </div>

            <div style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '14px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '0.74rem', textTransform: 'uppercase', color: 'var(--text-dim)', fontWeight: 700 }}>
                Start Work Time
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: displayStartTime !== '—' ? 'var(--success)' : 'var(--text-muted)', marginTop: 6 }}>
                {displayStartTime}
              </div>
            </div>

            <div style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '14px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '0.74rem', textTransform: 'uppercase', color: 'var(--text-dim)', fontWeight: 700 }}>
                End Work Time
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: displayEndTime !== '—' ? 'var(--accent-blue)' : 'var(--text-muted)', marginTop: 6 }}>
                {displayEndTime}
              </div>
            </div>
          </div>

          {/* Action Button: START WORK / END WORK (Section 6) */}
          <div>
            {!isWorking ? (
              <div>
                <button
                  onClick={handleStartWork}
                  className="btn btn-success btn-full btn-lg"
                  disabled={actionLoading}
                  style={{
                    padding: '16px 20px',
                    fontSize: '1.1rem',
                    fontWeight: 800,
                    letterSpacing: '0.04em',
                    boxShadow: '0 0 25px rgba(16, 185, 129, 0.35)'
                  }}
                >
                  <Play size={22} fill="currentColor" />
                  <span>{actionLoading ? 'Capturing GPS & Starting...' : 'START WORK'}</span>
                </button>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-dim)', textAlign: 'center', marginTop: 10 }}>
                  <ShieldCheck size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4, color: 'var(--primary)' }} />
                  Your browser will request location permission to record GPS coordinates for the job site.
                </div>
              </div>
            ) : (
              <div>
                <button
                  onClick={handleOpenEndWorkModal}
                  className="btn btn-danger btn-full btn-lg"
                  disabled={actionLoading}
                  style={{
                    padding: '16px 20px',
                    fontSize: '1.1rem',
                    fontWeight: 800,
                    letterSpacing: '0.04em',
                    boxShadow: '0 0 25px rgba(239, 68, 68, 0.35)'
                  }}
                >
                  <Square size={20} fill="currentColor" />
                  <span>{actionLoading ? 'Completing Session...' : 'END WORK & RECORD SHIFTS'}</span>
                </button>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-dim)', textAlign: 'center', marginTop: 10 }}>
                  End work will record your final GPS location and update your shift count for today.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Wage Estimator & Monthly Summary */}
      <div className="panel" style={{ marginBottom: 20 }}>
        <div className="panel-header">
          <div className="panel-title">
            <Banknote size={18} color="var(--primary)" />
            <span>Shift Wages & Earnings</span>
          </div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
            Rate: {formatINR(summary?.salaryPerShift ?? 700)} / shift
          </span>
        </div>
        <div className="panel-body">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ background: 'var(--bg-surface)', padding: 14, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', textAlign: 'center' }}>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>Today's Earnings</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--success)', marginTop: 4 }}>
                {formatINR(summary?.estimatedSalary ?? (displayShifts * (summary?.salaryPerShift || 700)))}
              </div>
            </div>
            <div style={{ background: 'var(--bg-surface)', padding: 14, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', textAlign: 'center' }}>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>This Month Shifts</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--primary)', marginTop: 4 }}>
                {summary?.monthShifts ?? displayShifts} shifts
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 28 }}>
        {[
          { id: 'my-attendance', label: 'My Attendance Calendar', desc: 'View past attendance dates & shifts', icon: Calendar, color: 'var(--primary)' },
          { id: 'my-work', label: 'My Work Sessions & GPS', desc: 'Start/End timestamps and job site logs', icon: Briefcase, color: 'var(--accent-blue)' },
          { id: 'my-salary', label: 'My Salary & Payslips', desc: 'Monthly shift earnings and payment status', icon: Banknote, color: 'var(--success)' },
          { id: 'my-profile', label: 'My Profile & Contact', desc: 'Phone number and personal settings', icon: UserCheck, color: 'var(--warning)' },
        ].map(item => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="panel"
              style={{
                padding: '16px 20px',
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{
                  width: 42,
                  height: 42,
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-color)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Icon size={20} color={item.color} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-main)' }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
                    {item.desc}
                  </div>
                </div>
              </div>
              <ChevronRight size={18} color="var(--text-dim)" />
            </div>
          );
        })}
      </div>

      {/* End Work Modal */}
      <Modal
        isOpen={endWorkModalOpen}
        onClose={() => setEndWorkModalOpen(false)}
        title="Complete Today's Work Session"
        maxWidth="460px"
      >
        <form onSubmit={handleConfirmEndWork}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: 16 }}>
            Confirm your shifts worked today for <strong>{businessTitle}</strong>:
          </p>

          <div className="form-group">
            <label className="form-label">Total Shifts Worked Today *</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 8 }}>
              {['0.5', '1.0', '1.5', '2.0'].map(val => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setShiftsWorked(val)}
                  className={`btn btn-sm ${shiftsWorked === val ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ fontWeight: 700 }}
                >
                  {val} Shift
                </button>
              ))}
            </div>
            <input
              type="number"
              step="0.5"
              min="0.5"
              max="5"
              className="form-input"
              value={shiftsWorked}
              onChange={(e) => setShiftsWorked(e.target.value)}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 20 }}>
            <label className="form-label">Work Summary / Job Notes</label>
            <textarea
              className="form-textarea"
              rows={2}
              placeholder="e.g. Completed apartment rewiring and main panel installation"
              value={jobNotes}
              onChange={(e) => setJobNotes(e.target.value)}
            />
          </div>

          <div className="modal-footer" style={{ margin: '0 -24px -24px', padding: '16px 24px' }}>
            <button
              type="button"
              onClick={() => setEndWorkModalOpen(false)}
              className="btn btn-secondary"
              disabled={actionLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-danger"
              disabled={actionLoading}
            >
              <Square size={16} fill="currentColor" />
              <span>{actionLoading ? 'Recording GPS...' : 'End Work & Save Shifts'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
