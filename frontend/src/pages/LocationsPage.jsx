import React, { useState, useEffect, useRef } from 'react';
import {
  MapPin,
  Navigation,
  ExternalLink,
  Radio,
  Clock,
  Phone,
  User,
  Copy,
  Check,
  Compass,
  AlertTriangle,
  Search,
  X
} from 'lucide-react';
import { locationService } from '../services/dashboardService';
import { useBusinessProfile } from '../hooks/useBusinessProfile';
import LocationMap from '../components/LocationMap';
import StatusBadge from '../components/StatusBadge';
import { formatDateIndian, formatTime12h } from '../utils/dateUtils';
import { useToast } from '../hooks/useToast';

export default function LocationsPage({ onNavigate }) {
  const [phoneSearch, setPhoneSearch] = useState('');
  const [trackingResult, setTrackingResult] = useState(null);
  const [locations, setLocations] = useState([]);
  const [mapFocusCenter, setMapFocusCenter] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [copiedCheckinLink, setCopiedCheckinLink] = useState(false);

  const lastQueryRef = useRef('');
  const { profile } = useBusinessProfile();
  const toast = useToast();

  const businessTitle = profile?.businessName || 'R. NIPEKSHA';
  const ownerTitle = profile?.ownerName || 'J. RAJAMANICKAM';

  const resetTrackingState = () => {
    lastQueryRef.current = '';
    setTrackingResult(null);
    setLocations([]);
    setMapFocusCenter(null);
    setHasSearched(false);
  };

  const trackByMobileNumber = async (rawPhone) => {
    const clean = (rawPhone || '').replace(/[^0-9]/g, '');
    if (clean.length < 4) {
      toast.info('Please enter at least 4 digits of the electrician mobile number.');
      return;
    }

    lastQueryRef.current = clean;
    setLoading(true);
    setHasSearched(true);
    setMapFocusCenter(null);

    try {
      const res = await locationService.trackByPhone(clean);
      // Ignore stale responses if the user changed the input mid-request
      if (lastQueryRef.current !== clean) return;

      setTrackingResult(res);

      if (res && res.found && res.employeeId) {
        const empLocations = await locationService.getLocations({ employeeId: res.employeeId });
        if (lastQueryRef.current !== clean) return;

        const merged = Array.isArray(empLocations) ? [...empLocations] : [];
        if (res.latestWorkLog && !merged.some(l => l.id === res.latestWorkLog.id)) {
          merged.unshift(res.latestWorkLog);
        }

        const gpsOnly = merged.filter(loc =>
          (loc.startLatitude != null && loc.startLongitude != null) ||
          (loc.endLatitude != null && loc.endLongitude != null)
        );
        setLocations(gpsOnly);
      } else {
        setLocations([]);
      }
    } catch (err) {
      if (lastQueryRef.current !== clean) return;
      setTrackingResult(null);
      setLocations([]);
      toast.error(err.message || 'Failed to track location for this mobile number.');
    } finally {
      if (lastQueryRef.current === clean) {
        setLoading(false);
      }
    }
  };

  // Automatically track once a full 10-digit mobile number is entered
  useEffect(() => {
    const clean = (phoneSearch || '').replace(/[^0-9]/g, '');
    if (clean.length === 0) {
      resetTrackingState();
      return;
    }
    if (clean.length >= 10 && clean !== lastQueryRef.current) {
      const timer = setTimeout(() => {
        trackByMobileNumber(clean);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [phoneSearch]);

  const handleSubmitTrack = (e) => {
    e.preventDefault();
    trackByMobileNumber(phoneSearch);
  };

  const handleClear = () => {
    setPhoneSearch('');
    resetTrackingState();
  };

  const cleanInputPhone = (phoneSearch || '').replace(/[^0-9]/g, '');
  const matchedEmployee = trackingResult?.found ? trackingResult : null;
  const targetPhone = matchedEmployee?.employeePhone || cleanInputPhone;

  const handleCopyCheckinLink = () => {
    const clean = (targetPhone || '').replace(/[^0-9]/g, '');
    const url = `${window.location.origin}/checkin${clean ? `?phone=${clean}` : ''}`;
    navigator.clipboard.writeText(url);
    setCopiedCheckinLink(true);
    toast.success('Worker GPS Check-in link copied!');
    setTimeout(() => setCopiedCheckinLink(false), 2500);
  };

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
          <h1 style={{ fontSize: '1.75rem', marginBottom: 4 }}>Track Electrician Location</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Enter a registered electrician mobile number to track their live GPS location on the map
          </p>
        </div>

        {/* Mobile Number Tracking Bar */}
        <form onSubmit={handleSubmitTrack} style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', minWidth: 260 }}>
            <Phone size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
            <input
              type="tel"
              className="form-input"
              style={{ paddingLeft: 36, paddingRight: phoneSearch ? 34 : 12, fontSize: '0.9rem' }}
              placeholder="Enter mobile number..."
              value={phoneSearch}
              onChange={(e) => setPhoneSearch(e.target.value)}
            />
            {phoneSearch && (
              <button
                type="button"
                onClick={handleClear}
                title="Clear mobile number"
                style={{
                  position: 'absolute',
                  right: 8,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: 4,
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <X size={15} />
              </button>
            )}
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading || cleanInputPhone.length < 4}>
            {loading ? <Compass size={16} className="spin" /> : <Search size={16} />}
            <span>{loading ? 'Tracking...' : 'Track Number'}</span>
          </button>
        </form>
      </div>

      {/* Initial Empty Prompt (before any mobile number is tracked) */}
      {!hasSearched && !loading && (
        <div className="panel" style={{ padding: '48px 24px', textAlign: 'center' }}>
          <div style={{
            width: 60,
            height: 60,
            borderRadius: '50%',
            background: 'rgba(245, 158, 11, 0.14)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
            color: 'var(--primary)'
          }}>
            <Phone size={28} />
          </div>
          <h2 style={{ fontSize: '1.2rem', marginBottom: 8 }}>Track by Mobile Number Only</h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: 460, margin: '0 auto', fontSize: '0.92rem' }}>
            Enter an electrician&apos;s registered mobile number above and click <strong>Track Number</strong> to view only that electrician&apos;s GPS coordinates and map pin.
          </p>
        </div>
      )}

      {/* Not Found Banner */}
      {hasSearched && !loading && trackingResult && !trackingResult.found && (
        <div className="panel" style={{
          padding: '24px',
          border: '1px solid rgba(239, 68, 68, 0.35)',
          background: 'rgba(239, 68, 68, 0.08)',
          display: 'flex',
          alignItems: 'center',
          gap: 14
        }}>
          <AlertTriangle size={24} color="#F87171" style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: 700, color: 'var(--text-main)', marginBottom: 2 }}>
              Mobile Number Not Found
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              {trackingResult.message || `No electrician registered with mobile number: ${phoneSearch}`}
            </div>
          </div>
        </div>
      )}

      {/* Matched Electrician Details */}
      {matchedEmployee && (
        <>
          <div className="panel" style={{
            marginBottom: 20,
            padding: '20px',
            background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.95) 0%, rgba(15, 23, 42, 0.95) 100%)',
            border: matchedEmployee.hasGps ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid rgba(245, 158, 11, 0.4)',
            boxShadow: 'var(--shadow-md)'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 16
            }}>
              {/* Left: Electrician Details */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  background: matchedEmployee.hasGps ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: matchedEmployee.hasGps ? 'var(--success)' : 'var(--primary)'
                }}>
                  <User size={24} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--text-main)' }}>
                      {matchedEmployee.employeeName}
                    </span>
                    <span style={{ fontSize: '0.78rem', background: 'rgba(245, 158, 11, 0.2)', color: 'var(--primary)', padding: '2px 8px', borderRadius: 4, fontWeight: 700 }}>
                      {matchedEmployee.employeeCode}
                    </span>
                    <StatusBadge status={matchedEmployee.employeeStatus} />
                    {matchedEmployee.hasGps ? (
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        background: 'rgba(16, 185, 129, 0.2)',
                        color: 'var(--success)',
                        padding: '2px 8px',
                        borderRadius: 4,
                        fontSize: '0.74rem',
                        fontWeight: 700
                      }}>
                        <Radio size={12} color="var(--success)" />
                        GPS TRACKED
                      </span>
                    ) : (
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        background: 'rgba(245, 158, 11, 0.15)',
                        color: 'var(--primary)',
                        padding: '2px 8px',
                        borderRadius: 4,
                        fontSize: '0.74rem',
                        fontWeight: 700
                      }}>
                        <AlertTriangle size={12} />
                        NO GPS LOGGED YET
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 6, fontSize: '0.88rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Phone size={13} color="var(--primary)" />
                      <strong style={{ color: 'var(--text-main)' }}>{matchedEmployee.employeePhone}</strong>
                    </span>
                    <span>• Rate: ₹{matchedEmployee.salaryPerShift}/shift</span>
                    {matchedEmployee.latestWorkLog && (
                      <span style={{ color: 'var(--text-dim)' }}>
                        • Last ping: {formatDateIndian(matchedEmployee.latestWorkLog.workDate)} ({formatTime12h(matchedEmployee.latestWorkLog.startTime)})
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: Action Buttons */}
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <a
                  href={`tel:${matchedEmployee.employeePhone}`}
                  className="btn btn-secondary btn-sm"
                  style={{ textDecoration: 'none' }}
                >
                  <Phone size={14} color="var(--success)" />
                  <span>Call Electrician</span>
                </a>

                {matchedEmployee.googleMapsUrl && (
                  <a
                    href={matchedEmployee.googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary btn-sm"
                    style={{ textDecoration: 'none' }}
                  >
                    <Navigation size={14} />
                    <span>Navigate (Google Maps)</span>
                  </a>
                )}

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleCopyCheckinLink}
                  title="Copy 1-tap GPS Check-in link to send to this electrician"
                >
                  {copiedCheckinLink ? <Check size={14} color="var(--success)" /> : <Copy size={14} color="var(--primary)" />}
                  <span>{copiedCheckinLink ? 'Copied Check-in Link' : 'Copy Check-in Link'}</span>
                </button>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onNavigate && onNavigate('work-logs')}
                  title="View work sessions in Work Logs"
                >
                  <Clock size={14} color="var(--primary)" />
                  <span>View in Work Logs</span>
                </button>
              </div>
            </div>
          </div>

          {/* Show Map ONLY when tracked mobile number has real GPS coordinates */}
          {locations.length > 0 ? (
            <>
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
                  <span>Active On-Site Sessions:</span>
                  <strong style={{ color: 'var(--success)' }}>{activeWorkingLocations.length}</strong>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', marginLeft: 'auto' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Tracked GPS Pins for {matchedEmployee.employeePhone}:</span>
                  <strong>{locations.length}</strong>
                </div>
              </div>

              <LocationMap
                locations={locations}
                center={mapFocusCenter}
                title={`GPS Location — ${matchedEmployee.employeeName} (${matchedEmployee.employeePhone})`}
              />

              <div className="panel" style={{ marginTop: 24 }}>
                <div className="panel-header">
                  <div className="panel-title">
                    <MapPin size={19} color="var(--primary)" />
                    <span>GPS Coordinate Log ({matchedEmployee.employeePhone})</span>
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="custom-table">
                    <thead>
                      <tr>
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
                      {locations.map((loc) => {
                        const hasStart = loc.startLatitude != null && loc.startLongitude != null;
                        const hasEnd = loc.endLatitude != null && loc.endLongitude != null;
                        const activeLat = loc.startLatitude ?? loc.endLatitude;
                        const activeLng = loc.startLongitude ?? loc.endLongitude;
                        const mapsUrl = activeLat != null && activeLng != null ? `https://www.google.com/maps?q=${activeLat},${activeLng}` : null;

                        return (
                          <tr key={loc.id}>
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
                                <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                                  <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    style={{ fontSize: '0.78rem' }}
                                    onClick={() => {
                                      setMapFocusCenter([activeLat, activeLng]);
                                      window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                    title="Focus map on this location"
                                  >
                                    <MapPin size={13} color="var(--primary)" />
                                    <span>Focus</span>
                                  </button>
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
                                </div>
                              ) : (
                                <span style={{ color: 'var(--text-dim)', fontSize: '0.78rem' }}>N/A</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            <div className="panel" style={{ padding: '36px 24px', textAlign: 'center' }}>
              <MapPin size={32} color="var(--primary)" style={{ margin: '0 auto 12px', opacity: 0.8 }} />
              <h3 style={{ fontSize: '1.08rem', marginBottom: 6 }}>No GPS Location Recorded Yet</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: 460, margin: '0 auto 16px' }}>
                <strong>{matchedEmployee.employeeName}</strong> ({matchedEmployee.employeePhone}) has not shared a mobile GPS check-in yet. Copy and send their check-in link so their phone GPS appears here.
              </p>
              <button type="button" className="btn btn-primary btn-sm" onClick={handleCopyCheckinLink}>
                {copiedCheckinLink ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedCheckinLink ? 'Copied Check-in Link' : 'Copy Worker GPS Check-in Link'}</span>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
