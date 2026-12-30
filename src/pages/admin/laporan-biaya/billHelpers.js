import { formatCurrencyIDR } from '../../../utils/format';

export function groupBillsByRepair(bills) {
  const map = new Map();

  for (const bill of bills) {
    const key = bill.kerusakan_id != null ? `repair-${bill.kerusakan_id}` : `bill-${bill.id}`;
    if (!map.has(key)) {
      map.set(key, {
        key,
        kerusakanId: bill.kerusakan_id,
        kendaraan: bill.kendaraan || bill.kerusakan?.kendaraan || null,
        driver: bill.kerusakan?.driver || null,
        mekanik: bill.mekanik || bill.kerusakan?.mekanik || null,
        kendala: Array.isArray(bill.kerusakan?.kendala) ? bill.kerusakan.kendala : [],
        latestDate: bill.created_at,
        total: 0,
        items: [],
        images: [],
      });
    }

    const group = map.get(key);
    group.items.push(bill);
    group.total += Number(bill.nominal) || 0;
    if (bill.gambar) {
      group.images.push({ id: bill.id, src: bill.gambar, label: bill.deskripsi });
    }
    if (bill.created_at && new Date(bill.created_at) > new Date(group.latestDate)) {
      group.latestDate = bill.created_at;
    }
  }

  return [...map.values()].sort(
    (left, right) => new Date(right.latestDate).getTime() - new Date(left.latestDate).getTime(),
  );
}

export function filterBillGroups(groups, search) {
  const query = search.trim().toLowerCase();
  if (!query) return groups;

  return groups.filter((group) => {
    const fields = [
      group.kendaraan?.merek,
      group.kendaraan?.plat_nomor,
      group.driver?.username,
      group.mekanik?.username,
      String(group.total),
      formatCurrencyIDR(group.total),
      ...group.items.map((bill) => bill.deskripsi),
    ];
    return fields.some((field) => String(field || '').toLowerCase().includes(query));
  });
}

