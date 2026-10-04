import React, { useState, useEffect } from 'react';
import {
  Clock,
  Calendar,
  User,
  MapPin,
  ExternalLink,
  Filter,
  CheckCircle2,
  Navigation,
  Plus,
  Edit2,
  Trash2,
  Briefcase,
  AlertCircle
} from 'lucide-react';
import { workLogService } from '../services/workLogService';
import { employeeService } from '../services/employeeService';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { formatDateIndian, formatTime12h, getTodayDateString } from '../utils/dateUtils';
import { useToast } from '../hooks/useToast';

export default function WorkLogsPage({ onNavigate }) {
  const [workLogs, setWorkLogs] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Modal state for Add/Edit
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLog, setEditingLog] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    employeeId: '',
    workDate: getTodayDateString(),
    startTime: '09:00',
    endTime: '18:00',
    status: 'COMPLETED',
    notes: '',
    startLatitude: '',
    startLongitude: '',
    syncAttendance: true
  });

  const toast = useToast();

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await workLogService.getAll({
        employeeId: selectedEmployeeId || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined
      });
      setWorkLogs(data || []);
    } catch (err) {
      toast.error('Failed to load work session logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    employeeService.getAll().then(res => setEmployees(res || []));
  }, [selectedEmployeeId, startDate, endDate]);

  const handleResetFilters = () => {
    setSelectedEmployeeId('');
    setStartDate('');
    setEndDate('');
  };

  const handleOpenAddModal = () => {
    setEditingLog(null);
    setFormData({
      employeeId: employees.length > 0 ? employees[0].id : '',
      workDate: getTodayDateString(),
      startTime: '09:00',
      endTime: '18:00',
      status: 'COMPLETED',
      notes: '',
      startLatitude: '11.0168',
      startLongitude: '76.9558',
      syncAttendance: true
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (log) => {
    setEditingLog(log);
    
    // Extract HH:mm from ISO start and end time
    let sTime = '09:00';
    if (log.startTime) {
      const d = new Date(log.startTime);
      sTime = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    }
    let eTime = '';
    if (log.endTime) {
      const d = new Date(log.endTime);
      eTime = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    }

    setFormData({
      employeeId: log.employeeId || '',
      workDate: log.workDate || getTodayDateString(),
      startTime: sTime,
      endTime: eTime,
      status: log.status || 'COMPLETED',
      notes: log.notes || '',
      startLatitude: log.startLatitude || '',
      startLongitude: log.startLongitude || '',
      syncAttendance: false
    });
    setModalOpen(true);
  };

  const handleDeleteLog = async (id, empName) => {
    if (!window.confirm(`Are you sure you want to delete this work session for ${empName}?`)) {
      return;
    }

    try {
      await workLogService.delete(id);
      toast.success('Work session deleted successfully.');
      fetchLogs();
    } catch (err) {
      toast.error(err.message || 'Failed to delete work session.');
    }
  };

  const handleSubmitModal = async (e) => {
    e.preventDefault();
    if (!formData.employeeId) {
      toast.error('Please select an electrician.');
      return;
    }
    if (!formData.workDate) {
      toast.error('Please enter the work date.');
      return;
    }
    if (!formData.startTime) {
      toast.error('Please enter start time.');
      return;
    }

    setSubmitting(true);
    try {
      // Build ISO timestamps for startTime and endTime
      const startDateTime = `${formData.workDate}T${formData.startTime}:00`;
      const endDateTime = formData.endTime ? `${formData.workDate}T${formData.endTime}:00` : null;

      const payload = {
        employeeId: Number(formData.employeeId),
        workDate: formData.workDate,
        startTime: startDateTime,
        endTime: endDateTime,
        status: formData.status,
        notes: formData.notes.trim(),
        startLatitude: formData.startLatitude ? parseFloat(formData.startLatitude) : null,
        startLongitude: formData.startLongitude ? parseFloat(formData.startLongitude) : null,
        syncAttendance: formData.syncAttendance
      };

      if (editingLog) {
        await workLogService.update(editingLog.id, payload);
        toast.success('Work session updated successfully!');
      } else {
        await workLogService.create(payload);
        toast.success('New work log created and recorded!');
      }

      setModalOpen(false);
      fetchLogs();
    } catch (err) {
      toast.error(err.message || 'Failed to save work session.');
    } finally {
      setSubmitting(false);
    }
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
          <h1 style={{ fontSize: '1.75rem', marginBottom: 4 }}>Work Sessions & Logs</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Manually log, assign, and track electrician job sites, work hours, and live GPS locations
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={handleOpenAddModal} className="btn btn-primary">
            <Plus size={16} />
            <span>+ Log / Assign Work</span>
          </button>

          <button onClick={() => onNavigate('locations')} className="btn btn-secondary">
            <Navigation size={16} />
            <span>View on Map</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="panel" style={{ padding: '16px 20px', marginBottom: 20 }}>
        <div className="filter-bar" style={{ margin: 0 }}>
          <div style={{ width: 220 }}>
            <select
              className="form-select"
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
            >
              <option value="">All Electricians</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>{emp.name} ({emp.employeeCode})</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>From:</span>
            <input
              type="date"
              className="form-input"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>To:</span>
            <input
              type="date"
              className="form-input"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          {(selectedEmployeeId || startDate || endDate) && (
            <button onClick={handleResetFilters} className="btn btn-secondary btn-sm">
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Logs Table */}
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <Clock size={19} color="var(--primary)" />
            <span>Work Sessions ({workLogs.length})</span>
          </div>
        </div>

        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Electrician</th>
                <th>Start Time & GPS</th>
                <th>End Time & GPS</th>
                <th>Duration</th>
                <th>Job Site Notes</th>
                <th>Status</th>
                <th>Map</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    Loading work session logs...
                  </td>
                </tr>
              ) : workLogs.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    No work session logs found. Click <strong>"+ Log / Assign Work"</strong> to add one manually.
                  </td>
                </tr>
              ) : (
                workLogs.map(log => {
                  const lat = log.startLatitude || log.endLatitude;
                  const lng = log.startLongitude || log.endLongitude;
                  const googleMapsUrl = lat ? `https://www.google.com/maps?q=${lat},${lng}` : null;

                  return (
                    <tr key={log.id}>
                      <td style={{ fontWeight: 600 }}>{formatDateIndian(log.workDate)}</td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{log.employeeName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-primary)' }}>{log.employeeCode}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{formatTime12h(log.startTime)}</div>
                        {log.startLatitude && (
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)' }}>
                            📍 {log.startLatitude.toFixed(4)}, {log.startLongitude.toFixed(4)}
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{log.endTime ? formatTime12h(log.endTime) : '-'}</div>
                        {log.endLatitude && (
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)' }}>
                            📍 {log.endLatitude.toFixed(4)}, {log.endLongitude.toFixed(4)}
                          </div>
                        )}
                      </td>
                      <td>
                        {log.durationMinutes ? (
                          <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                            {Math.floor(log.durationMinutes / 60)}h {log.durationMinutes % 60}m
                          </span>
                        ) : (
                          <span style={{ color: 'var(--success)', fontWeight: 600, fontSize: '0.85rem' }}>
                            Working Now
                          </span>
                        )}
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem', maxWidth: 220 }}>
                        {log.notes || '-'}
                      </td>
                      <td>
                        <StatusBadge status={log.status} />
                      </td>
                      <td>
                        {googleMapsUrl ? (
                          <a
                            href={googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-secondary btn-sm"
                            title="View coordinates on Google Maps"
                            style={{ padding: '4px 8px' }}
                          >
                            <MapPin size={13} color="var(--primary)" />
                            <span>Map</span>
                            <ExternalLink size={11} />
                          </a>
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>-</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          <button
                            onClick={() => handleOpenEditModal(log)}
                            className="btn btn-secondary btn-sm"
                            title="Edit work log manually"
                            style={{ padding: '5px 8px' }}
                          >
                            <Edit2 size={14} color="var(--primary)" />
                          </button>
                          <button
                            onClick={() => handleDeleteLog(log.id, log.employeeName)}
                            className="btn btn-secondary btn-sm"
                            title="Delete this work log"
                            style={{ padding: '5px 8px', color: 'var(--danger)' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Work Session Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingLog ? 'Edit Work Session' : 'Manual Work Log / Task Entry'}
        maxWidth="540px"
      >
        <form onSubmit={handleSubmitModal}>
          <div className="form-group">
            <label className="form-label">Assign Electrician *</label>
            <select
              className="form-select"
              value={formData.employeeId}
              onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
              required
            >
              <option value="">-- Choose Electrician --</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.employeeCode}) - ₹{emp.salaryPerShift}/shift
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Work Date *</label>
              <input
                type="date"
                className="form-input"
                value={formData.workDate}
                onChange={(e) => setFormData({ ...formData, workDate: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Status *</label>
              <select
                className="form-select"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="COMPLETED">COMPLETED</option>
                <option value="WORKING">WORKING (In Progress)</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Start Time *</label>
              <input
                type="time"
                className="form-input"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">End Time (Leave blank if working)</label>
              <input
                type="time"
                className="form-input"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Job Site & Work Notes *</label>
            <textarea
              className="form-textarea"
              rows={3}
              placeholder="e.g. 3BHK flat DB Dressing, switchboard installation at Gandhipuram, client: S. Ramesh"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Latitude (Optional)</label>
              <input
                type="number"
                step="any"
                className="form-input"
                placeholder="e.g. 11.0168"
                value={formData.startLatitude}
                onChange={(e) => setFormData({ ...formData, startLatitude: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Longitude (Optional)</label>
              <input
                type="number"
                step="any"
                className="form-input"
                placeholder="e.g. 76.9558"
                value={formData.startLongitude}
                onChange={(e) => setFormData({ ...formData, startLongitude: e.target.value })}
              />
            </div>
          </div>

          {!editingLog && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 12px',
              background: 'rgba(245, 158, 11, 0.1)',
              borderRadius: 'var(--radius-sm)',
              marginBottom: 16
            }}>
              <input
                type="checkbox"
                id="sync-att-check"
                checked={formData.syncAttendance}
                onChange={(e) => setFormData({ ...formData, syncAttendance: e.target.checked })}
                style={{ width: 16, height: 16, accentColor: 'var(--primary)' }}
              />
              <label htmlFor="sync-att-check" style={{ fontSize: '0.84rem', color: 'var(--text-main)', cursor: 'pointer' }}>
                Auto-mark Attendance as <strong>PRESENT</strong> for this date
              </label>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setModalOpen(false)}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Saving...' : (editingLog ? 'Save Changes' : 'Create Work Log')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
