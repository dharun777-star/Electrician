import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import { formatTime12h, formatDateIndian } from '../utils/dateUtils';

// Custom Map Pin Icons using Leaflet divIcon
const createCustomIcon = (isWorking, isSelected = false) => {
  const color = isSelected ? '#F59E0B' : (isWorking ? '#10B981' : '#3B82F6');
  const pulseColor = isSelected ? 'rgba(245,158,11,0.5)' : (isWorking ? 'rgba(16,185,129,0.4)' : 'rgba(59,130,246,0.3)');
  const pulseHtml = `<span style="position:absolute; width:28px; height:28px; border-radius:50%; background:${pulseColor}; animation:ping 1.5s cubic-bezier(0,0,0.2,1) infinite;"></span>`;
  
  return L.divIcon({
    className: 'custom-map-marker',
    html: `
      <div style="position:relative; display:flex; align-items:center; justify-content:center; width:30px; height:30px;">
        ${pulseHtml}
        <div style="background:${color}; width:20px; height:20px; border-radius:50%; border:3px solid #FFFFFF; box-shadow:0 2px 8px rgba(0,0,0,0.6); z-index:2;"></div>
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -15]
  });
};

function MapViewportController({ center, zoom, validMarkers, selectedPin }) {
  const map = useMap();
  const selLat = selectedPin?.lat;
  const selLng = selectedPin?.lng;
  const cLat = center?.[0];
  const cLng = center?.[1];
  const markerKey = validMarkers
    .map(m => `${m.id}:${m.startLatitude ?? m.endLatitude},${m.startLongitude ?? m.endLongitude}`)
    .join('|');

  useEffect(() => {
    if (selLat != null && selLng != null && !Number.isNaN(Number(selLat)) && !Number.isNaN(Number(selLng))) {
      map.setView([Number(selLat), Number(selLng)], 14);
      return;
    }
    if (cLat != null && cLng != null && !Number.isNaN(Number(cLat)) && !Number.isNaN(Number(cLng))) {
      map.setView([Number(cLat), Number(cLng)], zoom || 13);
      return;
    }
    if (validMarkers.length > 1) {
      const points = validMarkers.map(m => [
        Number(m.startLatitude ?? m.endLatitude),
        Number(m.startLongitude ?? m.endLongitude)
      ]);
      map.fitBounds(points, { padding: [50, 50], maxZoom: 13 });
    } else if (validMarkers.length === 1) {
      const m = validMarkers[0];
      map.setView([Number(m.startLatitude ?? m.endLatitude), Number(m.startLongitude ?? m.endLongitude)], 13);
    }
  }, [selLat, selLng, cLat, cLng, zoom, markerKey, map]);

  return null;
}

function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      if (onLocationSelect) {
        onLocationSelect(e.latlng.lat, e.latlng.lng);
      }
    }
  });
  return null;
}

export default function LocationMap({
  locations = [],
  center,
  zoom = 12,
  onLocationSelect = null,
  selectedPin = null,
  title = "Electrician Job Locations"
}) {
  // Filter items with valid start or end coordinates
  const validMarkers = locations.filter(loc =>
    (loc.startLatitude != null && loc.startLongitude != null) || (loc.endLatitude != null && loc.endLongitude != null)
  );

  const hasPin = Boolean(selectedPin && selectedPin.lat != null && selectedPin.lng != null);
  const hasExplicitCenter = Array.isArray(center) && center.length === 2 && center[0] != null && center[1] != null;

  if (validMarkers.length === 0 && !hasPin && !hasExplicitCenter && !onLocationSelect) {
    return (
      <div className="panel" style={{ padding: '36px 24px', textAlign: 'center' }}>
        <MapPin size={32} color="var(--primary)" style={{ margin: '0 auto 10px', opacity: 0.75 }} />
        <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 4 }}>{title}</div>
        <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
          No GPS coordinates available to display on the map.
        </div>
      </div>
    );
  }

  const mapCenter = hasPin
    ? [Number(selectedPin.lat), Number(selectedPin.lng)]
    : (hasExplicitCenter
        ? center
        : (validMarkers.length > 0
            ? [Number(validMarkers[0].startLatitude ?? validMarkers[0].endLatitude), Number(validMarkers[0].startLongitude ?? validMarkers[0].endLongitude)]
            : [10.9601, 78.0766]));

  return (
    <div className="panel" style={{ overflow: 'hidden' }}>
      <div className="panel-header">
        <div className="panel-title">
          <Navigation size={20} color="var(--primary)" />
          <span>{title} ({validMarkers.length + (selectedPin ? 1 : 0)})</span>
        </div>
        <div style={{ display: 'flex', gap: 14, fontSize: '0.8rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#10B981', display: 'inline-block' }}></span>
            Currently Working
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#3B82F6', display: 'inline-block' }}></span>
            Completed Work
          </span>
          {onLocationSelect && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--primary)', fontWeight: 700 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#F59E0B', display: 'inline-block' }}></span>
              Click Map to Pin Location
            </span>
          )}
        </div>
      </div>

      <div className="map-container">
        <MapContainer center={mapCenter} zoom={zoom} scrollWheelZoom={true}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapViewportController center={center} zoom={zoom} validMarkers={validMarkers} selectedPin={selectedPin} />
          {onLocationSelect && <MapClickHandler onLocationSelect={onLocationSelect} />}

          {/* Render Selected / New Pin */}
          {selectedPin && selectedPin.lat && selectedPin.lng && (
            <Marker
              position={[Number(selectedPin.lat), Number(selectedPin.lng)]}
              icon={createCustomIcon(false, true)}
            >
              <Popup>
                <div style={{ color: '#0F172A', padding: '4px 2px', minWidth: 180 }}>
                  <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#D97706', marginBottom: 2 }}>
                    📍 {selectedPin.title || 'Selected Site Location'}
                  </div>
                  {selectedPin.subtitle && (
                    <div style={{ fontSize: '0.78rem', color: '#475569', marginBottom: 4 }}>
                      {selectedPin.subtitle}
                    </div>
                  )}
                  <div style={{ fontSize: '0.74rem', color: '#64748B' }}>
                    {Number(selectedPin.lat).toFixed(5)}, {Number(selectedPin.lng).toFixed(5)}
                  </div>
                </div>
              </Popup>
            </Marker>
          )}

          {validMarkers.map(loc => {
            const lat = Number(loc.startLatitude ?? loc.endLatitude);
            const lng = Number(loc.startLongitude ?? loc.endLongitude);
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
