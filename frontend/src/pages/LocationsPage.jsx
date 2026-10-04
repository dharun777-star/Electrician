import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Calendar,
  Navigation,
  ExternalLink,
  Radio,
  Clock,
  Phone,
  User
} from 'lucide-react';
import { locationService } from '../services/dashboardService';
import { employeeService } from '../services/employeeService';
import { useBusinessProfile } from '../hooks/useBusinessProfile';
import LocationMap from '../components/LocationMap';
import StatusBadge from '../components/StatusBadge';
import { formatDateIndian, formatTime12h, getTodayDateString } from '../utils/dateUtils';
import { useToast } from '../hooks/useToast';

export default function LocationsPage() {
  const [locations, setLocations] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [selectedDate, setSelectedDate] = useState(getTodayDateString());
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [loading, setLoading] = useState(true);

  const { profile } = useBusinessProfile();
  const toast = useToast();

  const businessTitle = profile?.businessName || 'R. NIPEKSHA';
  const ownerTitle = profile?.ownerName || 'J. RAJAMANICKAM';

  const fetchLocations = async () => {
    setLoading(true);
    try {
      const data = await locationService.getLocations({
        date: selectedDate || undefined,
        employeeId: selectedEmployeeId || undefined
      });
      setLocations(data || []);
    } catch (err) {
      toast.error('Failed to load GPS location records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
    employeeService.getAll().then(res => setEmployees(res || []));
  }, [selectedDate, selectedEmployeeId]);

  const activeWorkingLocations = locations.filter(l => l.status === 'WORKING');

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
            {businessTitle} • Owner: {ownerTitle}
          </div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: 4 }}>Electrician GPS Work Locations</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Transparent job site check-in coordinates recorded with employee browser permission
          </p>
        </div>

        {/* Filter bar */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ width: 220 }}>
            <select
              className="form-select"
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
            >
              <option value="">All Electricians</option>
              {employees.map(e => (
                <option key={e.id} value={e.id}>{e.name} ({e.phone || e.employeeCode})</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--bg-card)', padding: '6px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <Calendar size={15} color="var(--primary)" />
            <input
              type="date"
              className="form-input"
              style={{ border: 'none', background: 'transparent', padding: 0, width: 130 }}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>

          <button
            onClick={() => setSelectedDate(getTodayDateString())}
            className="btn btn-secondary btn-sm"
          >
            Today
          </button>
        </div>
      </div>

      {/* Summary Pill Bar */}
      <div style={{
        display: 'flex',
        gap: 16,
        flexWrap: 'wrap',
        marginBottom: 20,
        background: 'var(--bg-card)',
        padding: '12px 18px',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-color)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
          <Radio size={16} color="var(--success)" />
          <span>Currently Working On-Site:</span>
          <strong style={{ color: 'var(--success)' }}>{activeWorkingLocations.length} Electricians</strong>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', marginLeft: 'auto' }}>
          <span style={{ color: 'var(--text-muted)' }}>Locations Logged for {formatDateIndian(selectedDate)}:</span>
          <strong>{locations.length} Sessions</strong>
        </div>
      </div>

      {/* Interactive Map */}
      <LocationMap locations={locations} />

      {/* Detailed Locations Table (Requirement 11) */}
      <div className="panel" style={{ marginTop: 24 }}>
        <div className="panel-header">
          <div className="panel-title">
            <MapPin size={19} color="var(--primary)" />
            <span>Authorized Site Check-ins & GPS Coordinate Log</span>
          </div>
        </div>

        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Phone</th>
                <th>Date</th>
                <th>Start Time</th>
                <th>Start Coordinates (Lat, Long)</th>
                <th>End Time</th>
                <th>End Coordinates (Lat, Long)</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Map Link</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    Loading GPS locations...
                  </td>
                </tr>
              ) : locations.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    No GPS locations recorded for this date.
                  </td>
                </tr>
              ) : (
                locations.map((loc) => {
                  const hasStart = loc.startLatitude != null && loc.startLongitude != null;
                  const hasEnd = loc.endLatitude != null && loc.endLongitude != null;
                  const activeLat = loc.startLatitude || loc.endLatitude;
                  const activeLng = loc.startLongitude || loc.endLongitude;
                  const mapsUrl = activeLat && activeLng ? `https://www.google.com/maps?q=${activeLat},${activeLng}` : null;

                  return (
                    <tr key={loc.id}>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{loc.employeeName}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>{loc.employeeCode}</div>
                      </td>
                      <td>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                          {loc.employeePhone || '—'}
                        </span>
                      </td>
                      <td>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                          {formatDateIndian(loc.workDate)}
                        </span>
                      </td>
                      <td>
                        <span style={{ color: 'var(--success)', fontWeight: 600 }}>
                          {loc.startTime ? formatTime12h(loc.startTime) : '—'}
                        </span>
                      </td>
                      <td>
                        {hasStart ? (
                          <div style={{ fontFamily: 'monospace', fontSize: '0.82rem', color: 'var(--text-main)' }}>
                            {loc.startLatitude.toFixed(5)}, {loc.startLongitude.toFixed(5)}
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>No GPS</span>
                        )}
                      </td>
                      <td>
                        <span style={{ color: loc.endTime ? 'var(--accent-blue)' : 'var(--text-dim)', fontWeight: 600 }}>
                          {loc.endTime ? formatTime12h(loc.endTime) : (loc.status === 'WORKING' ? 'In Progress' : '—')}
                        </span>
                      </td>
                      <td>
                        {hasEnd ? (
                          <div style={{ fontFamily: 'monospace', fontSize: '0.82rem', color: 'var(--text-main)' }}>
                            {loc.endLatitude.toFixed(5)}, {loc.endLongitude.toFixed(5)}
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>
                            {loc.status === 'WORKING' ? 'Session active' : '—'}
                          </span>
                        )}
                      </td>
                      <td>
                        <StatusBadge status={loc.status} />
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {mapsUrl ? (
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-secondary btn-sm"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.78rem' }}
                          >
                            <Navigation size={13} color="var(--primary)" />
                            <span>Navigate</span>
                            <ExternalLink size={12} />
                          </a>
                        ) : (
                          <span style={{ color: 'var(--text-dim)', fontSize: '0.78rem' }}>N/A</span>
                        )}
                      </td>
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
