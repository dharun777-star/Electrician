// Date utilities adhering to Asia/Kolkata timezone and Indian display formats

export function getTodayDateString() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`; // YYYY-MM-DD for form inputs
}

export function getCurrentMonthString() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`; // YYYY-MM
}

export function formatDateIndian(dateInput) {
  if (!dateInput) return 'N/A';
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return dateInput;
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}-${month}-${year}`; // DD-MM-YYYY
}

export function formatDateLong(dateInput) {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return dateInput;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }); // e.g. "03 October 2026"
}

export function getDayName(dateInput) {
  const d = dateInput ? new Date(dateInput) : new Date();
  return d.toLocaleDateString('en-IN', { weekday: 'long' }); // e.g. "Saturday"
}

export function formatTime12h(timeInput) {
  if (!timeInput) return 'N/A';
  if (typeof timeInput === 'string' && /^\d{1,2}:\d{2}(:\d{2})?$/.test(timeInput.trim())) {
    const parts = timeInput.trim().split(':');
    let h = parseInt(parts[0], 10);
    const m = parts[1];
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${String(h).padStart(2, '0')}:${m} ${ampm}`;
  }
  const d = new Date(timeInput);
  if (isNaN(d.getTime())) return timeInput;
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }); // e.g. "08:32 AM"
}

export const formatTimeOnly = formatTime12h;

export function formatDateTime(dateTimeInput) {
  if (!dateTimeInput) return 'N/A';
  return `${formatDateIndian(dateTimeInput)} ${formatTime12h(dateTimeInput)}`;
}
