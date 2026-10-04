import React from 'react';

export default function StatusBadge({ status, type }) {
  if (!status) return null;

  const normalized = String(status).toUpperCase();

  let badgeClass = 'badge-neutral';
  let label = normalized.replace('_', ' ');

  if (normalized === 'WORKING' || normalized === 'PRESENT' || normalized === 'PAID' || normalized === 'ACTIVE') {
    badgeClass = 'badge-success';
  } else if (normalized === 'HALF_DAY' || normalized === 'PENDING' || normalized === 'PARTIAL') {
    badgeClass = 'badge-warning';
  } else if (normalized === 'ABSENT' || normalized === 'INACTIVE' || normalized === 'REJECTED') {
    badgeClass = 'badge-danger';
  } else if (normalized === 'COMPLETED' || normalized === 'LEAVE') {
    badgeClass = 'badge-info';
  }

  return (
    <span className={`badge ${badgeClass}`}>
      {normalized === 'WORKING' && <span className="live-pulse" style={{ width: 6, height: 6 }} />}
      {label}
    </span>
  );
}
