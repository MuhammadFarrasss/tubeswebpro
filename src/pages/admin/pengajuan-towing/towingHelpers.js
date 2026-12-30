export const TOWING_STATUS_BADGE = {
  Pending: {
    label: 'Pending',
    bg: 'rgba(245, 158, 11, 0.18)',
    color: '#FBBF24',
    border: 'rgba(251, 191, 36, 0.28)',
  },
  Diproses: {
    label: 'Diproses',
    bg: 'rgba(56, 189, 248, 0.16)',
    color: '#38BDF8',
    border: 'rgba(56, 189, 248, 0.28)',
  },
  Selesai: {
    label: 'Selesai',
    bg: 'rgba(16, 185, 129, 0.18)',
    color: '#34D399',
    border: 'rgba(52, 211, 153, 0.26)',
  },
  Cancelled: {
    label: 'Dibatalkan',
    bg: 'rgba(148, 163, 184, 0.14)',
    color: '#94A3B8',
    border: 'rgba(148, 163, 184, 0.24)',
  },
};

export function getMapsUrl(item) {
  if (item.latitude != null && item.longitude != null) {
    return `https://www.google.com/maps?q=${item.latitude},${item.longitude}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.lokasi || '')}`;
}

export function formatDateTime(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  const datePart = date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const timePart = date
    .toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false })
    .replace(':', '.');
  return `${datePart} • ${timePart}`;
}
