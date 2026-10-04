import React, { useState, useEffect } from 'react';
import { Briefcase, Clock, MapPin, ExternalLink } from 'lucide-react';
import { workLogService } from '../services/workLogService';
import StatusBadge from '../components/StatusBadge';
import { formatDateIndian, formatTime12h } from '../utils/dateUtils';
import { useToast } from '../hooks/useToast';

export default function EmployeeWorkPage() {
  const [workLogs, setWorkLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const fetchWorkHistory = async () => {
    setLoading(true);
    try {
      const data = await workLogService.getMyHistory();
      setWorkLogs(data || []);
    } catch (err) {
      toast.error('Failed to load your work sessions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkHistory();
  }, []);

  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: '1.65rem', marginBottom: 4 }}>My Work Sessions</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
          History of all on-field work sessions, start/end timestamps, and recorded GPS locations
        </p>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <Briefcase size={18} color="var(--primary)" />
            <span>Work Sessions ({workLogs.length})</span>
          </div>
        </div>

        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Check-in & GPS</th>
                <th>Check-out & GPS</th>
                <th>Duration</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Map</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    Loading your work sessions...
                  </td>
                </tr>
              ) : workLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    No work sessions found. Start a work session from your Dashboard!
                  </td>
                </tr>
              ) : (
                workLogs.map(log => {
                  const lat = log.startLatitude || log.endLatitude;
                  const lng = log.startLongitude || log.endLongitude;
                  const mapsUrl = lat ? `https://www.google.com/maps?q=${lat},${lng}` : null;

                  return (
                    <tr key={log.id}>
                      <td style={{ fontWeight: 600 }}>{formatDateIndian(log.workDate)}</td>
                      <td>
                        <div>{formatTime12h(log.startTime)}</div>
                        {log.startLatitude && (
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)' }}>
                            📍 {log.startLatitude.toFixed(4)}, {log.startLongitude.toFixed(4)}
                          </div>
                        )}
                      </td>
                      <td>
                        <div>{log.endTime ? formatTime12h(log.endTime) : '-'}</div>
                        {log.endLatitude && (
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)' }}>
                            📍 {log.endLatitude.toFixed(4)}, {log.endLongitude.toFixed(4)}
                          </div>
                        )}
                      </td>
                      <td>
                        {log.durationMinutes ? `${Math.floor(log.durationMinutes / 60)}h ${log.durationMinutes % 60}m` : (
                          <span style={{ color: 'var(--success)', fontWeight: 600 }}>Working</span>
                        )}
                      </td>
                      <td><StatusBadge status={log.status} /></td>
                      <td style={{ textAlign: 'right' }}>
                        {mapsUrl ? (
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-secondary btn-sm"
                            title="View your recorded coordinates on map"
                          >
                            <ExternalLink size={13} />
                          </a>
                        ) : '-'}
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
