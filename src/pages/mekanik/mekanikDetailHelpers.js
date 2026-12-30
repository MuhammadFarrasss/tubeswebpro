export const findKerusakanById = (list, targetId) => list.find((item) => String(item.id) === String(targetId));
export const formatKendalaCount = (count) => `Daftar Kendala (${count || 0})`;
export const BILL_LIMITS = { MAX_COST: 50000000, MIN_COST: 1000 };
