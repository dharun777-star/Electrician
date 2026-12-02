import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Calendar,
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
  Briefcase,
  CheckCircle2,
  X
} from 'lucide-react';
import { locationService } from '../services/dashboardService';
import { employeeService } from '../services/employeeService';
import { workLogService } from '../services/workLogService';
import { useBusinessProfile } from '../hooks/useBusinessProfile';
import LocationMap from '../components/LocationMap';
import StatusBadge from '../components/StatusBadge';
import { formatDateIndian, formatTime12h, getTodayDateString } from '../utils/dateUtils';
import { useToast } from '../hooks/useToast';

// Popular local Tamil Nadu / Karur electrical site presets for quick pin
const SITE_PRESETS = [
  { name: 'Karur Town / Bus Stand Site', lat: 10.96010, lng: 78.07660 },
  { name: 'Thanthonimalai Site', lat: 10.94120, lng: 78.08150 },
  { name: 'Vengamedu Substation', lat: 10.97660, lng: 78.06950 },
  { name: 'Pasupathipalayam Commercial', lat: 10.95580, lng: 78.09120 },
  { name: 'Kulithalai Site', lat: 10.93170, lng: 78.41480 },
  { name: 'Puliyur Industrial Site', lat: 10.97740, lng: 78.18150 },
  { name: 'Aravakurichi Substation', lat: 10.77450, lng: 77.91630 }
];

export default function LocationsPage({ onNavigate }) {
  const [locations, setLocations] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [mapFocusCenter, setMapFocusCenter] = useState(null);
  const [phoneSearch, setPhoneSearch] = useState('');
  const [trackingResult, setTrackingResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [trackingLoading, setTrackingLoading] = useState(false);

  // Address search and interactive map pin state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [selectedPin, setSelectedPin] = useState(null);
  const [quickLat, setQuickLat] = useState('');
  const [quickLng, setQuickLng] = useState('');
  const [quickSite, setQuickSite] = useState('');
  const [pinEmployeeId, setPinEmployeeId] = useState('');
  const [savingPin, setSavingPin] = useState(false);
  const [copiedCheckinLink, setCopiedCheckinLink] = useState(false);
  const [gpsAccuracyInfo, setGpsAccuracyInfo] = useState(null);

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
    employeeService.getAll().then(res => {
      const list = res || [];
      setEmployees(list);
      if (list.length > 0 && !pinEmployeeId) {
        setPinEmployeeId(String(list[0].id));
      }
    });
  }, [selectedDate, selectedEmployeeId]);

  // Query live phone tracking when phoneSearch changes
  useEffect(() => {
    const clean = (phoneSearch || '').replace(/[^0-9]/g, '');
    if (clean.length >= 4) {
      setTrackingLoading(true);
      locationService.trackByPhone(clean)
        .then(res => {
          setTrackingResult(res);
          if (res && res.employeeId) {
            setSelectedEmployeeId(String(res.employeeId));
          }
        })
        .catch(() => setTrackingResult(null))
        .finally(() => setTrackingLoading(false));
    } else {
      setTrackingResult(null);
    }
  }, [phoneSearch]);

  const handlePhoneSearchChange = (val) => {
    setPhoneSearch(val);
    if (!val.trim()) {
      setSelectedEmployeeId('');
      setTrackingResult(null);
    }
  };

  const handleSelectEmployee = (eId) => {
    setSelectedEmployeeId(eId);
    if (eId) {
      setPinEmployeeId(String(eId));
    }
    const emp = employees.find(x => String(x.id) === String(eId));
    if (emp) {
      setPhoneSearch(emp.phone || '');
    } else {
      setPhoneSearch('');
      setTrackingResult(null);
    }
  };

  const handleClearPin = () => {
    setSelectedPin(null);
    setQuickLat('');
    setQuickLng('');
    setQuickSite('');
    setGpsAccuracyInfo(null);
  };

  const handleAssignPinnedSite = async () => {
    const targetEmpId = pinEmployeeId || selectedEmployeeId || activeEmployee?.id;
    if (!targetEmpId) {
      toast.error('Please select an electrician to assign this pinned location.');
      return;
    }
    const lat = parseFloat(quickLat);
    const lng = parseFloat(quickLng);
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      toast.error('Invalid pin coordinates. Click on the map or search a place first.');
      return;
    }

    setSavingPin(true);
    try {
      const now = new Date();
      const dateStr = selectedDate || getTodayDateString();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      await workLogService.create({
        employeeId: Number(targetEmpId),
        workDate: dateStr,
        startTime: `${dateStr}T${hh}:${mm}:00`,
        status: 'WORKING',
        notes: (quickSite || 'Pinned Job Site').trim(),
        startLatitude: lat,
        startLongitude: lng,
        syncAttendance: true
      });
      toast.success('GPS location pinned & logged to electrician work session!');
      handleClearPin();
      fetchLocations();
    } catch (err) {
      toast.error(err.message || 'Failed to save pinned location.');
    } finally {
      setSavingPin(false);
    }
  };

  const handleCopyCheckinLink = () => {
    const clean = (targetPhone || '').replace(/[^0-9]/g, '');
    const url = `${window.location.origin}/checkin${clean ? `?phone=${clean}` : ''}`;
    navigator.clipboard.writeText(url);
    setCopiedCheckinLink(true);
    toast.success('Worker GPS Check-in link copied!');
    setTimeout(() => setCopiedCheckinLink(false), 2500);
  };

  // Matched employee object
  const activeEmployee = trackingResult?.employeeId
    ? employees.find(e => e.id === trackingResult.employeeId) || {
        id: trackingResult.employeeId,
        name: trackingResult.employeeName,
        phone: trackingResult.employeePhone,
        employeeCode: trackingResult.employeeCode,
        salaryPerShift: trackingResult.salaryPerShift,
        status: trackingResult.employeeStatus
      }
    : employees.find(e => String(e.id) === String(selectedEmployeeId));

  const targetPhone = activeEmployee?.phone || phoneSearch.replace(/[^0-9]/g, '');

  // Search places via Nominatim OpenStreetMap
  const handleSearchPlaces = async () => {
    if (!searchQuery.trim()) return;
    setSearchLoading(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery.trim())}&limit=5&countrycodes=in`);
      const data = await res.json();
      setSearchResults(Array.isArray(data) ? data : []);
      if (!data || data.length === 0) {
        toast.info('No places found matching your search. Try adding city name, e.g. "Gandhipuram Coimbatore".');
      }
    } catch (err) {
      toast.error('Search failed. Please check internet connection.');
    } finally {
      setSearchLoading(false);
    }
  };

  const handlePickSearchResult = (item) => {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);
    const shortName = item.display_name.split(',').slice(0, 2).join(',').trim();
    setQuickLat(lat.toFixed(5));
    setQuickLng(lng.toFixed(5));
    setQuickSite(shortName);
    setSelectedPin({
      lat,
      lng,
      title: shortName,
      subtitle: item.display_name
    });
    setSearchResults([]);
    toast.success(`Pinned: ${shortName}`);
  };

  const handleSelectPreset = (preset) => {
    setQuickSite(preset.name);
    setQuickLat(preset.lat.toFixed(5));
    setQuickLng(preset.lng.toFixed(5));
    setSelectedPin({
      lat: preset.lat,
      lng: preset.lng,
      title: preset.name,
      subtitle: 'Popular Site Preset'
    });
    toast.info(`Selected site: ${preset.name}`);
  };

  // Click on Leaflet map to drop pin
  const handleMapLocationSelect = async (lat, lng) => {
    setQuickLat(lat.toFixed(5));
    setQuickLng(lng.toFixed(5));
    setSelectedPin({
      lat,
      lng,
      title: 'Pinned Job Site',
      subtitle: `${lat.toFixed(4)}, ${lng.toFixed(4)}`
    });

    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      const data = await res.json();
      if (data && data.display_name) {
        const shortName = data.display_name.split(',').slice(0, 2).join(',').trim();
        setQuickSite(shortName || 'Job Site Pin');
        setSelectedPin({
          lat,
          lng,
          title: shortName || 'Pinned Job Site',
          subtitle: data.display_name
        });
        toast.info(`Map pin placed at: ${shortName}`);
      }
    } catch (e) {
      toast.info(`Pin set to coordinates: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
    }
  };

  // Admin Quick GPS Pinning with accuracy inspection
  const handleUseMyGps = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const acc = Math.round(pos.coords.accuracy);
        setQuickLat(lat.toFixed(5));
        setQuickLng(lng.toFixed(5));
        setSelectedPin({
          lat,
          lng,
          title: 'My Device Location',
          subtitle: `Accuracy: ±${acc}m`
        });

        if (acc > 1000) {
          setGpsAccuracyInfo(`Broadband Wi-Fi IP (~${Math.round(acc/1000)}km accuracy). May resolve to regional ISP gateway in nearby district.`);
          toast.warning(`Note: Wi-Fi location detected (±${Math.round(acc/1000)}km). In India, broadband ISP gateways often route through nearby districts. For exact GPS, click on the map or search address.`);
        } else {
          setGpsAccuracyInfo(`High precision GPS (±${acc}m)`);
          toast.success(`Captured device GPS: ${lat.toFixed(4)}, ${lng.toFixed(4)} (±${acc}m)`);
        }
      },
      (err) => {
        toast.error('Could not get current GPS coordinates. Please allow location permissions.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Combine locations for map: If tracking a specific employee and they have a latestWorkLog not in locations, include it
  let mapDisplayLocations = [...locations];
  if (trackingResult?.latestWorkLog) {
    const exists = mapDisplayLocations.some(l => l.id === trackingResult.latestWorkLog.id);
    if (!exists) {
      mapDisplayLocations.unshift(trackingResult.latestWorkLog);
    }
  }

  // Filter map locations by phone search if search active
  if (phoneSearch.trim()) {
    const cleanSearch = phoneSearch.replace(/[^0-9]/g, '');
    mapDisplayLocations = mapDisplayLocations.filter(loc => {
      const locPhone = (loc.employeePhone || '').replace(/[^0-9]/g, '');
      return locPhone.includes(cleanSearch);
    });
  }

  const activeWorkingLocations = mapDisplayLocations.filter(l => l.status === 'WORKING');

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
            Track live job sites by mobile number, receive worker GPS pings & navigate on Google Maps
          </p>
        </div>

        {/* Filter bar */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Track by Phone Number Input */}
          <div style={{ position: 'relative', minWidth: 230 }}>
            <Phone size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: 34, fontSize: '0.85rem' }}
              placeholder="Track by phone number..."
              value={phoneSearch}
              onChange={(e) => handlePhoneSearchChange(e.target.value)}
            />
            {trackingLoading && (
              <Compass size={14} className="spin" style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
            )}
          </div>

          {/* Electricians dropdown */}
          <div style={{ minWidth: 200 }}>
            <select
              className="form-select"
              value={selectedEmployeeId}
              onChange={(e) => handleSelectEmployee(e.target.value)}
            >
              <option value="">All Electricians</option>
              {employees.map(e => (
                <option key={e.id} value={e.id}>{e.name} ({e.phone || e.employeeCode})</option>
              ))}
            </select>
          </div>

          {/* Date Picker */}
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
            onClick={() => { setMapFocusCenter(null); setSelectedDate(getTodayDateString()); }}
            className={`btn btn-sm ${selectedDate === getTodayDateString() ? 'btn-primary' : 'btn-secondary'}`}
          >
            Today
          </button>
          <button
            onClick={() => { setMapFocusCenter(null); setSelectedDate(''); }}
            className={`btn btn-sm ${!selectedDate ? 'btn-primary' : 'btn-secondary'}`}
            title="Show all recorded GPS locations"
          >
            All Locations
          </button>
        </div>
      </div>

      {/* District / Geolocation Advisory Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.85) 0%, rgba(15, 23, 42, 0.95) 100%)',
        border: '1px solid rgba(245, 158, 11, 0.3)',
        borderRadius: 'var(--radius-md)',
        padding: '16px 20px',
        marginBottom: 20
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <Compass size={22} color="var(--primary)" style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ fontSize: '0.88rem', lineHeight: 1.5 }}>
            <div style={{ fontWeight: 800, color: 'var(--text-main)', marginBottom: 4 }}>
              💡 Live Electrician GPS & Work Log Sites:
            </div>
            <div style={{ color: 'var(--text-muted)' }}>
              • <strong>Job Sites Managed by Admin</strong>: All work sites, job descriptions, coordinates, and shift timings are created and operated <strong>exclusively by the Admin</strong> in the <strong>Work Logs</strong> page.
              <br />
              • <strong>Live Map & Geolocation</strong>: Desktop computers and Wi-Fi networks lack GPS satellite chips and route via regional telecom ISP gateways. The interactive map below allows you to view recorded pins, search landmarks, and navigate directly via Google Maps.
            </div>
          </div>
        </div>
      </div>

      {/* Place / Site Search & Address Autocomplete */}
      <div className="panel" style={{ padding: '14px 18px', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: '1 1 320px', position: 'relative' }}>
            <Search size={18} color="var(--primary)" />
            <input
              type="text"
              className="form-input"
              placeholder="Search job site, landmark, street or city (e.g. Karur, Kulithalai, Thanthonimalai)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSearchPlaces(); }}
              style={{ flex: 1 }}
            />
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleSearchPlaces}
              disabled={searchLoading}
            >
              {searchLoading ? 'Searching...' : 'Search Place'}
            </button>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Popular Sites:</span>
            {SITE_PRESETS.map(p => (
              <button
                key={p.name}
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '0.74rem', padding: '3px 8px' }}
                onClick={() => handleSelectPreset(p)}
              >
                {p.name.split(' ')[0]}
              </button>
            ))}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleUseMyGps}
              title="Capture current device GPS coordinates"
            >
              <Compass size={14} color="var(--primary)" />
              <span>Use My GPS</span>
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onNavigate && onNavigate('work-logs')}
              title="Work log sites are managed by Admin in Work Logs"
            >
              <Briefcase size={14} />
              <span>Admin Work Logs</span>
            </button>
          </div>
        </div>

        {gpsAccuracyInfo && (
          <div style={{ marginTop: 10, fontSize: '0.78rem', color: 'var(--primary)', fontWeight: 600 }}>
            📡 {gpsAccuracyInfo}
          </div>
        )}

        {/* Search Results Dropdown List */}
        {searchResults.length > 0 && (
          <div style={{
            marginTop: 12,
            borderTop: '1px solid var(--border-color)',
            paddingTop: 10,
            display: 'flex',
            flexDirection: 'column',
            gap: 6
          }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', fontWeight: 700 }}>
              Search Results (Click to pinpoint on map):
            </div>
            {searchResults.map((res, i) => (
              <div
                key={i}
                onClick={() => handlePickSearchResult(res)}
                style={{
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(255, 255, 255, 0.04)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  fontSize: '0.85rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MapPin size={15} color="var(--primary)" />
                  <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>{res.display_name}</span>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontFamily: 'monospace' }}>
                  {Number(res.lat).toFixed(4)}, {Number(res.lon).toFixed(4)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Real-time Phone Tracking Result Banner */}
      {activeEmployee && (
        <div className="panel" style={{
          marginBottom: 20,
          padding: '20px',
          background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.95) 0%, rgba(15, 23, 42, 0.95) 100%)',
          border: trackingResult?.hasGps ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid rgba(245, 158, 11, 0.4)',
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
                background: trackingResult?.hasGps ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: trackingResult?.hasGps ? 'var(--success)' : 'var(--primary)'
              }}>
                <User size={24} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--text-main)' }}>
                    {activeEmployee.name}
                  </span>
                  <span style={{ fontSize: '0.78rem', background: 'rgba(245, 158, 11, 0.2)', color: 'var(--primary)', padding: '2px 8px', borderRadius: 4, fontWeight: 700 }}>
                    {activeEmployee.employeeCode}
                  </span>
                  <StatusBadge status={activeEmployee.status} />
                  {trackingResult?.hasGps ? (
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
                    <strong style={{ color: 'var(--text-main)' }}>{activeEmployee.phone}</strong>
                  </span>
                  <span>• Rate: ₹{activeEmployee.salaryPerShift}/shift</span>
                  {trackingResult?.latestWorkLog && (
                    <span style={{ color: 'var(--text-dim)' }}>
                      • Last ping: {formatDateIndian(trackingResult.latestWorkLog.workDate)} ({formatTime12h(trackingResult.latestWorkLog.startTime)})
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Action Buttons */}
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <a
                href={`tel:${activeEmployee.phone}`}
                className="btn btn-secondary btn-sm"
                style={{ textDecoration: 'none' }}
              >
                <Phone size={14} color="var(--success)" />
                <span>Call Electrician</span>
              </a>

              {trackingResult?.googleMapsUrl && (
                <a
                  href={trackingResult.googleMapsUrl}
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
                title="View & assign work sessions in Work Logs"
              >
                <Clock size={14} color="var(--primary)" />
                <span>View in Work Logs</span>
              </button>
            </div>
          </div>
        </div>
      )}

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
          <span style={{ color: 'var(--text-muted)' }}>Locations Displayed:</span>
          <strong>{mapDisplayLocations.length} Sessions</strong>
        </div>
      </div>

      {/* Pinned Site Quick Assign Panel */}
      {selectedPin && quickLat && quickLng && (
        <div className="panel" style={{
          marginBottom: 20,
          padding: '16px 20px',
          border: '1px solid rgba(245, 158, 11, 0.45)',
          background: 'rgba(245, 158, 11, 0.06)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', flex: '1 1 360px' }}>
              <MapPin size={18} color="var(--primary)" />
              <input
                type="text"
                className="form-input form-input-sm"
                style={{ minWidth: 200, flex: '1 1 200px' }}
                placeholder="Pinned site name / notes..."
                value={quickSite}
                onChange={(e) => setQuickSite(e.target.value)}
              />
              <span style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 700 }}>
                {quickLat}, {quickLng}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <select
                className="form-select form-select-sm"
                style={{ minWidth: 180 }}
                value={pinEmployeeId || selectedEmployeeId || ''}
                onChange={(e) => setPinEmployeeId(e.target.value)}
              >
                <option value="">-- Select Electrician --</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.name} ({emp.employeeCode})</option>
                ))}
              </select>

              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleAssignPinnedSite}
                disabled={savingPin}
              >
                <CheckCircle2 size={14} />
                <span>{savingPin ? 'Saving...' : 'Assign & Log Pin'}</span>
              </button>

              <a
                href={`https://www.google.com/maps?q=${quickLat},${quickLng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
                style={{ textDecoration: 'none' }}
              >
                <ExternalLink size={13} />
                <span>Google Maps</span>
              </a>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleClearPin}
                title="Clear pin"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Map */}
      <LocationMap
        locations={mapDisplayLocations}
        center={mapFocusCenter}
        onLocationSelect={handleMapLocationSelect}
        selectedPin={selectedPin}
      />

      {/* Detailed Locations Table */}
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
              ) : mapDisplayLocations.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    {phoneSearch ? `No GPS locations found for phone ${phoneSearch}. Check Admin Work Logs for site assignments.` : 'No GPS locations recorded for this date.'}
                  </td>
                </tr>
              ) : (
                mapDisplayLocations.map((loc) => {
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
                        <span style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.86rem' }}>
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
                          <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              style={{ fontSize: '0.78rem' }}
                              onClick={() => {
                                setSelectedPin(null);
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
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
