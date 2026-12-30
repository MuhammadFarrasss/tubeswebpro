export const REPAIR_STATUS_META = {
  Pending: { label: 'Pending', background: 'rgba(245, 158, 11, 0.16)', color: '#FBBF24', border: 'rgba(251, 191, 36, 0.28)' },
  Perbaikan: { label: 'Perbaikan', background: 'rgba(217, 119, 6, 0.2)', color: '#FBBF24', border: 'rgba(251, 191, 36, 0.24)' },
  Normal: { label: 'Normal', background: 'rgba(16, 185, 129, 0.18)', color: '#34D399', border: 'rgba(52, 211, 153, 0.26)' },
};

export function filterRepairItems(items, search) {
  const query = search.trim().toLowerCase();
  if (!query) return items;
  return items.filter((item) => [
    item.kendaraan?.merek,
    item.kendaraan?.plat_nomor,
    item.driver?.username,
    item.mekanik?.username,
  ].some((value) => String(value || '').toLowerCase().includes(query)));
}

