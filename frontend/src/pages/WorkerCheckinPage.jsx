import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Phone,
  CheckCircle2,
  AlertCircle,
  Navigation,
  Zap,
  Compass,
  Building,
  UserCheck
} from 'lucide-react';
import { locationService } from '../services/dashboardService';
import { useBusinessProfile } from '../hooks/useBusinessProfile';

export default function WorkerCheckinPage() {
  const { profile } = useBusinessProfile();
  const businessTitle = profile?.businessName || 'R. NIPEKSHA';
  const ownerTitle = profile?.ownerName || 'J. RAJAMANICKAM';
  const [phone, setPhone] = useState('');
  const [siteName, setSiteName] = useState('');
  const [notes, setNotes] = useState('');
  const [workerInfo, setWorkerInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Extract phone from URL parameter on load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const p = params.get('phone') || '';
    if (p) {
      setPhone(p);
      verifyWorker(p);
    }
  }, []);

  const verifyWorker = async (phoneToVerify) => {
    const clean = (phoneToVerify || '').replace(/[^0-9]/g, '');
    if (clean.length < 5) {
      setWorkerInfo(null);
      return;
    }
    setVerifying(true);
    try {
      const res = await locationService.getPublicWorkerInfo(clean);
      if (res && res.found) {
        setWorkerInfo(res);
        setError(null);
      } else {
        setWorkerInfo(null);
      }
    } catch (e) {
      // Ignore background verify failure
    } finally {
      setVerifying(false);
    }
  };

  const handlePhoneChange = (e) => {
    const val = e.target.value;
    setPhone(val);
    const clean = val.replace(/[^0-9]/g, '');
    if (clean.length >= 10) {
      verifyWorker(clean);
    } else {
      setWorkerInfo(null);
    }
  };

  const handleShareLocation = () => {
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    if (!cleanPhone || cleanPhone.length < 5) {
      setError('Please enter your registered 10-digit mobile number.');
      return;
    }

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your mobile browser. Please use Chrome or Safari.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        try {
          const res = await locationService.publicCheckin({
            phone: cleanPhone,
            latitude,
            longitude,
            siteName: siteName.trim() || undefined,
            notes: notes.trim() || `GPS Mobile Check-in (Accuracy: ${Math.round(accuracy)}m)`
          });

          setResult({
            success: true,
            employeeName: res.employeeName,
            employeeCode: res.employeeCode,
            latitude,
            longitude,
            accuracy: Math.round(accuracy),
            mapsUrl: `https://www.google.com/maps?q=${latitude},${longitude}`,
            time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
          });
        } catch (apiErr) {
          setError(apiErr.message || 'Failed to submit GPS location. Check phone number and try again.');
        } finally {
          setLoading(false);
        }
      },
      (geoErr) => {
        setLoading(false);
        if (geoErr.code === 1) {
          setError('Location access was denied. Please allow location permissions in your browser settings to check in.');
        } else if (geoErr.code === 2) {
          setError('Location unavailable. Please make sure GPS/Location is turned ON in your phone settings.');
        } else {
          setError('GPS request timed out. Please try again.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    );
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px 16px',
      background: 'radial-gradient(ellipse at top, #1E293B 0%, #0B0F19 100%)',
      fontFamily: 'Inter, system-ui, sans-serif'
    }}>
      <div style={{
        width: '100%',
        maxWidth: 440,
        background: 'rgba(17, 24, 39, 0.92)',
        backdropFilter: 'blur(16px)',
        border: '1px solid var(--border-color)',
        borderRadius: 20,
        padding: '30px 24px',
        boxShadow: 'var(--shadow-lg), 0 0 40px rgba(0,0,0,0.5)',
        color: 'var(--text-main)'
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{
            width: 52,
            height: 52,
            background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
            borderRadius: 14,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 12px',
            boxShadow: '0 0 20px rgba(245, 158, 11, 0.4)'
          }}>
            <Zap size={28} fill="#0B0F19" />
          </div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: 4, letterSpacing: '0.02em' }}>
            {businessTitle}
          </h1>
          <p style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 700, margin: 0 }}>
            Owner: {ownerTitle}
          </p>
          <div style={{
            display: 'inline-block',
            marginTop: 8,
            padding: '4px 12px',
            borderRadius: 'var(--radius-full)',
            background: 'rgba(14, 165, 233, 0.12)',
            border: '1px solid rgba(14, 165, 233, 0.25)',
            color: '#38BDF8',
            fontSize: '0.74rem',
            fontWeight: 700,
            textTransform: 'uppercase'
          }}>
            📍 Electrician On-Site Mobile Check-In
          </div>
        </div>

        {/* Verified Worker Badge */}
        {workerInfo && (
          <div style={{
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: 12,
            padding: '12px 14px',
            marginBottom: 20,
            display: 'flex',
            alignItems: 'center',
            gap: 12
          }}>
            <UserCheck size={24} color="var(--success)" />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 800, fontSize: '0.96rem', color: 'var(--text-main)' }}>
                {workerInfo.employeeName}
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                Code: <strong style={{ color: 'var(--primary)' }}>{workerInfo.employeeCode}</strong> • Rate: ₹{workerInfo.salaryPerShift}/shift
              </div>
            </div>
            <span style={{
              background: 'var(--success)',
              color: '#000',
              fontWeight: 800,
              fontSize: '0.7rem',
              padding: '2px 8px',
              borderRadius: 4
            }}>
              VERIFIED
            </span>
          </div>
        )}

        {/* Input Fields */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label" htmlFor="checkin-phone">
              Your Mobile Number <span style={{ color: 'var(--primary)' }}>*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <Phone size={17} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
              <input
                id="checkin-phone"
                type="tel"
                className="form-input"
                style={{ paddingLeft: 42, fontSize: '0.95rem' }}
                placeholder="e.g. 6380294644"
                value={phone}
                onChange={handlePhoneChange}
                required
              />
            </div>
            {verifying && (
              <span style={{ fontSize: '0.74rem', color: 'var(--primary)', marginTop: 4, display: 'block' }}>
                Verifying electrician profile...
              </span>
            )}
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label" htmlFor="checkin-site">
              Job Site / Work Location (Optional)
            </label>
            <div style={{ position: 'relative' }}>
              <Building size={17} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
              <input
                id="checkin-site"
                type="text"
                className="form-input"
                style={{ paddingLeft: 42, fontSize: '0.9rem' }}
                placeholder="e.g. Gandhipuram Substation, RS Puram Flat"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label" htmlFor="checkin-notes">
              Notes / Work Details (Optional)
            </label>
            <textarea
              id="checkin-notes"
              className="form-input"
              rows={2}
              style={{ fontSize: '0.86rem', resize: 'vertical' }}
              placeholder="e.g. Wiring installation underway"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: 10,
            padding: '12px 14px',
            marginTop: 16,
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            color: '#FCA5A5',
            fontSize: '0.84rem'
          }}>
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{error}</span>
          </div>
        )}

        {/* Success Result Banner */}
        {result && (
          <div style={{
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.35)',
            borderRadius: 12,
            padding: '16px',
            marginTop: 18,
            textAlign: 'center'
          }}>
            <CheckCircle2 size={36} color="var(--success)" style={{ margin: '0 auto 8px' }} />
            <h3 style={{ color: 'var(--success)', fontSize: '1.1rem', marginBottom: 4 }}>
              Location Checked In!
            </h3>
            <p style={{ color: 'var(--text-main)', fontSize: '0.88rem', marginBottom: 12 }}>
              Coordinates sent to Owner <strong>{ownerTitle}</strong> at {result.time}
            </p>
            <div style={{
              background: 'rgba(0,0,0,0.3)',
              padding: '10px',
              borderRadius: 8,
              fontSize: '0.82rem',
              fontFamily: 'monospace',
              color: 'var(--primary)',
              marginBottom: 14
            }}>
              Lat: {result.latitude.toFixed(5)}, Lng: {result.longitude.toFixed(5)} (±{result.accuracy}m)
            </div>
            <a
              href={result.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
              style={{ textDecoration: 'none', width: '100%', justifyContent: 'center' }}
            >
              <Navigation size={14} color="var(--primary)" />
              <span>Verify My Pin on Google Maps</span>
            </a>
          </div>
        )}

        {/* Main Action Button */}
        <div style={{ marginTop: 22 }}>
          <button
            type="button"
            className="btn btn-primary btn-full btn-lg"
            disabled={loading}
            onClick={handleShareLocation}
            style={{
              padding: '14px 20px',
              fontSize: '1rem',
              fontWeight: 800,
              boxShadow: '0 0 25px rgba(245, 158, 11, 0.35)'
            }}
          >
            {loading ? (
              <>
                <Compass size={20} className="spin" />
                <span>Acquiring Phone GPS...</span>
              </>
            ) : (
              <>
                <MapPin size={20} />
                <span>📍 Share Live GPS Location</span>
              </>
            )}
          </button>
        </div>

        <p style={{
          textAlign: 'center',
          color: 'var(--text-dim)',
          fontSize: '0.74rem',
          marginTop: 18,
          marginBottom: 0
        }}>
          * Location is captured securely through your smartphone browser with your explicit permission.
        </p>
      </div>
    </div>
  );
}
