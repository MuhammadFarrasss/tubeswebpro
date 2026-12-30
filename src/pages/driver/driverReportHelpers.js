export const REPORT_HEADER_INFO = { title: 'Laporan Kerusakan', tip: 'Laporkan kendala mesin/fisik armada secara akurat' };
export const getInitialReportForm = () => ({ catatan: '', kendala: [] });
export const createKendalaItem = (name, desc) => ({ name: name.trim(), description: desc.trim() });
export const checkReportValidity = (form) => Boolean(form.catatan?.trim() && form.kendala?.length > 0);
export const REPORT_SUCCESS_MSG = 'Laporan kerusakan berhasil diajukan dan menunggu persetujuan admin';
export const CANCEL_REPORT_CONFIRMATION = 'Yakin ingin membatalkan laporan pengajuan kerusakan ini?';
export const formatKendalaSummary = (list) => `${(list || []).length} komponen bermasalah dilaporkan`;
export const DRIVER_REPORT_STATUS_TABS = ['Semua', 'Pending', 'Perbaikan', 'Normal', 'Cancelled'];
