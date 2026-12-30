export const FUEL_STATUS_META = {
  Pending: { label: 'Menunggu', background: 'rgba(245,158,11,0.18)', color: '#FBBF24', border: 'rgba(251,191,36,0.28)' },
  Selesai: { label: 'Selesai', background: 'rgba(16,185,129,0.18)', color: '#34D399', border: 'rgba(52,211,153,0.26)' },
  Diterima: { label: 'Selesai', background: 'rgba(16,185,129,0.18)', color: '#34D399', border: 'rgba(52,211,153,0.26)' },
  Cancelled: { label: 'Dibatalkan', background: 'rgba(148,163,184,0.14)', color: '#94A3B8', border: 'rgba(148,163,184,0.24)' },
};

export const MAX_IMAGE_SIZE = 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function filterFuelReceipts(receipts, search) {
  const query = search.trim().toLowerCase();
  if (!query) return receipts;
  return receipts.filter((item) => [
    item.driver?.username,
    item.bank,
    item.no_rekening,
    item.kendaraan?.merek,
    item.kendaraan?.plat_nomor,
  ].some((value) => String(value || '').toLowerCase().includes(query)));
}

export function formatFuelDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function readImageAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Gagal membaca file bukti transfer'));
    reader.readAsDataURL(file);
  });
}

