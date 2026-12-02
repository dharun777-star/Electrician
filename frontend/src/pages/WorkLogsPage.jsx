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
  AlertCircle,
  Search,
  Compass,
  Check
} from 'lucide-react';
import { workLogService } from '../services/workLogService';
import { employeeService } from '../services/employeeService';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { formatDateIndian, formatTime12h, getTodayDateString } from '../utils/dateUtils';
import { useToast } from '../hooks/useToast';

// Popular local electrical job site presets (Karur & nearby Tamil Nadu)
const SITE_PRESETS = [
  { name: 'Karur Town / Bus Stand Site', lat: 10.96010, lng: 78.07660 },
  { name: 'Thanthonimalai Site', lat: 10.94120, lng: 78.08150 },
  { name: 'Vengamedu Substation', lat: 10.97660, lng: 78.06950 },
  { name: 'Pasupathipalayam Commercial', lat: 10.95580, lng: 78.09120 },
  { name: 'Kulithalai Site', lat: 10.93170, lng: 78.41480 },
  { name: 'Puliyur Industrial Site', lat: 10.97740, lng: 78.18150 },
  { name: 'Aravakurichi Substation', lat: 10.77450, lng: 77.91630 }
];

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
    startTime: '08:30',
    endTime: '17:30',
    status: 'COMPLETED',
    notes: '',
    startLatitude: '',
    startLongitude: '',
    syncAttendance: true
  });

  // Modal Site Search & GPS states
  const [siteSearch, setSiteSearch] = useState('');
  const [siteSearchResults, setSiteSearchResults] = useState([]);
  const [siteSearching, setSiteSearching] = useState(false);
  const [gpsAccuracyInfo, setGpsAccuracyInfo] = useState(null);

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
    setSiteSearch('');
    setSiteSearchResults([]);
    setGpsAccuracyInfo(null);
    setFormData({
      employeeId: employees.length > 0 ? employees[0].id : '',
      workDate: getTodayDateString(),
      startTime: '08:30',
      endTime: '17:30',
      status: 'COMPLETED',
      notes: '',
      startLatitude: '',
      startLongitude: '',
      syncAttendance: true
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (log) => {
    setEditingLog(log);
    setSiteSearch('');
    setSiteSearchResults([]);
    setGpsAccuracyInfo(null);

    // Extract HH:mm from ISO start and end time
    let sTime = '08:30';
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
      startLatitude: log.startLatitude ? String(log.startLatitude) : '',
      startLongitude: log.startLongitude ? String(log.startLongitude) : '',
      syncAttendance: true
    });
    setModalOpen(true);
  };

  // Search address via Nominatim OpenStreetMap
  const handleSearchSitePlaces = async () => {
    if (!siteSearch.trim()) return;
    setSiteSearching(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(siteSearch.trim())}&limit=5&countrycodes=in`);
      const data = await res.json();
      setSiteSearchResults(Array.isArray(data) ? data : []);
      if (!data || data.length === 0) {
        toast.info('No places found. Try adding city name, e.g. "Gandhipuram Coimbatore".');
      }
    } catch (err) {
      toast.error('Search failed. Check your network.');
    } finally {
      setSiteSearching(false);
    }
  };

  const handlePickSiteResult = (item) => {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);
    const shortName = item.display_name.split(',').slice(0, 2).join(',').trim();
    setFormData(prev => ({
      ...prev,
      startLatitude: lat.toFixed(5),
      startLongitude: lng.toFixed(5),
      notes: prev.notes ? `${prev.notes} (${shortName})` : shortName
    }));
    setSiteSearchResults([]);
    setSiteSearch('');
    toast.success(`Site coordinates set: ${shortName}`);
  };

  const handleUseCurrentGps = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported by this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const acc = Math.round(pos.coords.accuracy);
        setFormData(prev => ({
          ...prev,
          startLatitude: lat.toFixed(5),
          startLongitude: lng.toFixed(5)
        }));
        if (acc > 1000) {
          setGpsAccuracyInfo(`Wi-Fi ISP Gateway (~${Math.round(acc / 1000)}km accuracy). May route to regional district hub.`);
          toast.warning(`Note: Wi-Fi location detected (±${Math.round(acc / 1000)}km). In India, broadband ISP gateways often route through nearby districts. You can pick an exact site preset or search by address.`);
        } else {
          setGpsAccuracyInfo(`GPS accuracy ±${acc}m`);
          toast.success(`Device GPS captured: ±${acc}m`);
        }
      },
      (err) => {
        toast.error('Could not get device GPS. Please check location permissions.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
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

          {/* Quick Shift Timings Presets */}
          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Shift Timings Preset</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>1-Click Auto-fill</span>
            </label>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setFormData({ ...formData, startTime: '08:30', endTime: '17:30', status: 'COMPLETED' })}
                style={{ fontSize: '0.76rem', padding: '4px 10px' }}
              >
                ⚡ Full Day (08:30–17:30)
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setFormData({ ...formData, startTime: '08:30', endTime: '13:00', status: 'COMPLETED' })}
                style={{ fontSize: '0.76rem', padding: '4px 10px' }}
              >
                🌅 Morning (08:30–13:00)
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setFormData({ ...formData, startTime: '13:00', endTime: '17:30', status: 'COMPLETED' })}
                style={{ fontSize: '0.76rem', padding: '4px 10px' }}
              >
                🌇 Afternoon (13:00–17:30)
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setFormData({ ...formData, startTime: '09:00', endTime: '18:00', status: 'COMPLETED' })}
                style={{ fontSize: '0.76rem', padding: '4px 10px' }}
              >
                🏢 General (09:00–18:00)
              </button>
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

          {/* Job Site & Location Selection Section */}
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: 12
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: '0.9rem', color: 'var(--primary)' }}>
              <MapPin size={16} />
              <span>Job Site & GPS Location (Admin Pinning)</span>
            </div>

            {/* Site Preset selector */}
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Common Electrical Site Preset</label>
              <select
                className="form-select"
                onChange={(e) => {
                  const preset = SITE_PRESETS.find(p => p.name === e.target.value);
                  if (preset) {
                    setFormData(prev => ({
                      ...prev,
                      startLatitude: preset.lat.toString(),
                      startLongitude: preset.lng.toString(),
                      notes: prev.notes ? `${preset.name} - ${prev.notes}` : preset.name
                    }));
                    toast.success(`Selected site: ${preset.name}`);
                  }
                }}
              >
                <option value="">-- Choose Common Site Preset --</option>
                {SITE_PRESETS.map(p => (
                  <option key={p.name} value={p.name}>{p.name}</option>
                ))}
              </select>
            </div>

            {/* Search address via OpenStreetMap Nominatim */}
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Or Search Landmark / Street / Town</label>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Gandhipuram, RS Puram, Hopes College, Pollachi..."
                  value={siteSearch}
                  onChange={(e) => setSiteSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSearchSitePlaces();
                    }
                  }}
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleSearchSitePlaces}
                  disabled={siteSearching}
                >
                  <Search size={14} />
                  <span>{siteSearching ? 'Searching...' : 'Search'}</span>
                </button>
              </div>

              {/* Search dropdown results */}
              {siteSearchResults.length > 0 && (
                <div style={{
                  marginTop: 6,
                  maxHeight: 160,
                  overflowY: 'auto',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-main)'
                }}>
                  {siteSearchResults.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => handlePickSiteResult(item)}
                      style={{
                        padding: '8px 10px',
                        cursor: 'pointer',
                        borderBottom: '1px solid var(--border-color)',
                        fontSize: '0.82rem',
                        transition: 'background 0.15s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(245, 158, 11, 0.1)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                        📍 {item.display_name.split(',')[0]}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        {item.display_name}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Device GPS and coordinates */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleUseCurrentGps}
                  style={{ fontSize: '0.78rem' }}
                >
                  <Compass size={14} color="var(--primary)" />
                  <span>Use My Current Device GPS</span>
                </button>

                {gpsAccuracyInfo && (
                  <span style={{
                    fontSize: '0.76rem',
                    color: gpsAccuracyInfo.includes('Wi-Fi') ? '#f59e0b' : '#10b981',
                    background: gpsAccuracyInfo.includes('Wi-Fi') ? 'rgba(245, 158, 11, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                    padding: '3px 8px',
                    borderRadius: 'var(--radius-sm)'
                  }}>
                    {gpsAccuracyInfo}
                  </span>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.78rem' }}>Latitude</label>
                  <input
                    type="number"
                    step="any"
                    className="form-input"
                    placeholder="e.g. 11.0168"
                    value={formData.startLatitude}
                    onChange={(e) => setFormData({ ...formData, startLatitude: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.78rem' }}>Longitude</label>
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
              Sync Attendance record (mark <strong>PRESENT</strong> and update Start/End work hours for this date)
            </label>
          </div>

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
