import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import { formatTime12h, formatDateIndian } from '../utils/dateUtils';

// Custom Map Pin Icons using Leaflet divIcon
const createCustomIcon = (isWorking) => {
  const color = isWorking ? '#10B981' : '#3B82F6';
  const pulseHtml = isWorking ? '<span style="position:absolute; width:28px; height:28px; border-radius:50%; background:rgba(16,185,129,0.4); animation:ping 1.5s cubic-bezier(0,0,0.2,1) infinite;"></span>' : '';
  
  return L.divIcon({
    className: 'custom-map-marker',
    html: `
      <div style="position:relative; display:flex; align-items:center; justify-content:center; width:30px; height:30px;">
        ${pulseHtml}
        <div style="background:${color}; width:20px; height:20px; border-radius:50%; border:3px solid #FFFFFF; box-shadow:0 2px 8px rgba(0,0,0,0.5); z-index:2;"></div>
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -15]
  });
};

function MapRecenter({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, zoom || 13);
    }
  }, [center, zoom, map]);
  return null;
}

export default function LocationMap({ locations = [], center, zoom = 12 }) {
  // Filter items with valid start or end coordinates
  const validMarkers = locations.filter(loc => 
    (loc.startLatitude && loc.startLongitude) || (loc.endLatitude && loc.endLongitude)
  );

  // Default center if none provided: Coimbatore/Chennai center (11.0168, 76.9558)
  const defaultCenter = [11.0168, 76.9558];
  const mapCenter = center || (validMarkers.length > 0 ? [validMarkers[0].startLatitude || validMarkers[0].endLatitude, validMarkers[0].startLongitude || validMarkers[0].endLongitude] : defaultCenter);

  if (validMarkers.length === 0) {
    return (
      <div className="panel" style={{ textAlign: 'center', padding: '40px 20px' }}>
        <MapPin size={48} style={{ color: 'var(--text-dim)', margin: '0 auto 16px' }} />
        <h4 style={{ marginBottom: 8 }}>No GPS Locations Recorded Yet</h4>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: 450, margin: '0 auto' }}>
          When electricians start or end their work sessions with GPS enabled, their real-time locations and work sites will appear here on the map.
        </p>
      </div>
    );
  }

  return (
    <div className="panel" style={{ overflow: 'hidden' }}>
      <div className="panel-header">
        <div className="panel-title">
          <Navigation size={20} color="var(--primary)" />
          <span>Electrician Job Locations ({validMarkers.length})</span>
        </div>
        <div style={{ display: 'flex', gap: 16, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#10B981', display: 'inline-block' }}></span>
            Currently Working
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#3B82F6', display: 'inline-block' }}></span>
            Completed Work
          </span>
        </div>
      </div>

      <div className="map-container">
        <MapContainer center={mapCenter} zoom={zoom} scrollWheelZoom={false}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapRecenter center={mapCenter} zoom={zoom} />

          {validMarkers.map(loc => {
            const lat = loc.startLatitude || loc.endLatitude;
            const lng = loc.startLongitude || loc.endLongitude;
            const isWorking = loc.status === 'WORKING';
            const googleMapsUrl = `https://www.google.com/maps?q=${lat},${lng}`;

            return (
              <Marker
                key={loc.id}
                position={[lat, lng]}
                icon={createCustomIcon(isWorking)}
              >
                <Popup>
                  <div style={{ color: '#0F172A', padding: '4px 2px', minWidth: 200 }}>
                    <div style={{ fontWeight: 800, fontSize: '1rem', color: '#1E293B', marginBottom: 2 }}>
                      {loc.employeeName}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748B', marginBottom: 8 }}>
                      ID: {loc.employeeCode} | {formatDateIndian(loc.workDate)}
                    </div>
                    <div style={{ fontSize: '0.82rem', marginBottom: 4 }}>
                      <strong>Status:</strong>{' '}
                      <span style={{ color: isWorking ? '#059669' : '#2563EB', fontWeight: 700 }}>
                        {loc.status}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.82rem', marginBottom: 4 }}>
                      <strong>Started:</strong> {formatTime12h(loc.startTime)}
                    </div>
                    {loc.endTime && (
                      <div style={{ fontSize: '0.82rem', marginBottom: 4 }}>
                        <strong>Ended:</strong> {formatTime12h(loc.endTime)}
                      </div>
                    )}
                    {loc.notes && (
                      <div style={{ fontSize: '0.78rem', color: '#475569', fontStyle: 'italic', marginTop: 4 }}>
                        "{loc.notes}"
                      </div>
                    )}
                    <div style={{ marginTop: 10, paddingTop: 8, borderTop: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.72rem', color: '#64748B' }}>
                        {lat.toFixed(4)}, {lng.toFixed(4)}
                      </span>
                      <a
                        href={googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          color: '#2563EB',
                          textDecoration: 'none'
                        }}
                      >
                        Google Maps <ExternalLink size={12} />
                      </a>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}
