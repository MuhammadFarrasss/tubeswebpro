export const getGreetingText = (name) => `${getTimeSalutation()}, ${name || 'Driver'}! Semangat bertugas hari ini.`;
function getTimeSalutation() {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 11) return 'Selamat pagi';
  if (hour >= 11 && hour < 15) return 'Selamat siang';
  if (hour >= 15 && hour < 18) return 'Selamat sore';
  return 'Selamat malam';
}
export const getAssignedVehicleSummary = (veh) => (veh ? `${veh.merek} - ${veh.plat_nomor}` : 'Belum ada kendaraan yang ditugaskan');
export const QUICK_ACTIONS = [
  { label: 'Lapor Kerusakan', path: '/driver/report', color: '#E8555A' },
  { label: 'Struk Bensin', path: '/driver/struk-bensin', color: '#FBBF24' },
  { label: 'Request Towing', path: '/driver/towing', color: '#38BDF8' },
];
export const DASHBOARD_FETCH_TIMEOUT = 10000;
export const sortActivitiesByDate = (list) => [...(list || [])].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
export const VEHICLE_READINESS = { Normal: 'Siap Beroperasi', Perbaikan: 'Sedang Masuk Bengkel' };
export const DASHBOARD_SKELETON_ROWS = 3;
