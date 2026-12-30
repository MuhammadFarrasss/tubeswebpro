export const VEHICLE_STATUSES = { NORMAL: 'Normal', REPAIR: 'Perbaikan' };

export const sanitizePlatNomor = (plat) => (plat || '').toUpperCase().trim();

export const PLAT_REGEX = /^[A-Z]{1,2}\s?\d{1,4}\s?[A-Z]{1,3}$/i;

export const SEARCH_DEBOUNCE_MS = 400;

export const VEHICLE_CHIP_COLORS = { Normal: 'success', Perbaikan: 'error' };

export const getInitialVehicleForm = () => ({ merek: '', plat_nomor: '', driver_id: '' });

export const mapDriverOptions = (drivers) => (drivers || []).map((driver) => ({
  value: driver.id,
  label: driver.username,
}));

export const DELETE_CONFIRM_MSG = 'Apakah Anda yakin ingin menghapus data kendaraan ini?';

export function validateForm(form) {
  const errors = {};
  if (!form.merek.trim()) errors.merek = 'Merek wajib diisi';
  if (!form.plat_nomor.trim()) {
    errors.plat_nomor = 'Plat nomor wajib diisi';
  } else if (!PLAT_REGEX.test(form.plat_nomor.replace(/\s/g, ''))) {
    errors.plat_nomor = 'Format plat nomor tidak valid (contoh: B 1234 XYZ)';
  }
  return errors;
}
