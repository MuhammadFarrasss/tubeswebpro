import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import DriverShell from '../../components/DriverShell';
import {
  bensinService,
  kendaraanService,
  kerusakanService,
  towingService,
} from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { ErrorState, LoadingSkeleton } from '../../components/StateComponents';
import {
  Box,
  Button,
  Typography,
} from '@mui/material';
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined';
import LocalGasStationOutlinedIcon from '@mui/icons-material/LocalGasStationOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import ReportOutlinedIcon from '@mui/icons-material/ReportOutlined';

const formatIDR = (val) => new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
}).format(Number(val) || 0);

const STATUS_META = {
  Normal: { label: 'Siap Beroperasi', color: '#34D399', bg: 'rgba(16,185,129,0.16)', border: 'rgba(52,211,153,0.28)' },
  Perbaikan: { label: 'Perbaikan', color: '#FF8A8E', bg: 'rgba(220,69,80,0.18)', border: 'rgba(240,104,114,0.32)' },
  Pending: { label: 'Menunggu', color: '#FBBF24', bg: 'rgba(245,158,11,0.16)', border: 'rgba(251,191,36,0.28)' },
  Diproses: { label: 'Diproses', color: '#38BDF8', bg: 'rgba(56,189,248,0.16)', border: 'rgba(56,189,248,0.28)' },
  Selesai: { label: 'Selesai', color: '#34D399', bg: 'rgba(16,185,129,0.16)', border: 'rgba(52,211,153,0.28)' },
  Diterima: { label: 'Selesai', color: '#34D399', bg: 'rgba(16,185,129,0.16)', border: 'rgba(52,211,153,0.28)' },
  Cancelled: { label: 'Dibatalkan', color: '#94A3B8', bg: 'rgba(148,163,184,0.12)', border: 'rgba(148,163,184,0.24)' },
};

const ACTIVITY_TABS = [
  { key: 'all', label: 'Semua' },
  { key: 'kerusakan', label: 'Kerusakan' },
  { key: 'bensin', label: 'Bensin' },
  { key: 'towing', label: 'Towing' },
];

const ACTIVITY_ICON = {
  kerusakan: { icon: BuildOutlinedIcon, color: '#FF8A8E', bg: 'rgba(220,69,80,0.16)' },
  bensin: { icon: LocalGasStationOutlinedIcon, color: '#FBBF24', bg: 'rgba(245,158,11,0.16)' },
  towing: { icon: LocalShippingOutlinedIcon, color: '#38BDF8', bg: 'rgba(56,189,248,0.16)' },
};

function formatShortDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getTimeSalutation() {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 11) return 'Selamat pagi';
  if (hour >= 11 && hour < 15) return 'Selamat siang';
  if (hour >= 15 && hour < 18) return 'Selamat sore';
  return 'Selamat malam';
}

function StatusBadge({ status, overrideLabel }) {
  const meta = STATUS_META[status] || {
    label: status || '-',
    color: '#B8AFC2',
    bg: 'rgba(184,175,194,0.1)',
    border: 'rgba(184,175,194,0.24)',
  };

  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.7,
        px: 1.2,
        py: 0.32,
        borderRadius: '999px',
        bgcolor: meta.bg,
        border: `1px solid ${meta.border}`,
        color: meta.color,
        fontSize: '0.72rem',
        fontWeight: 700,
        lineHeight: 1.2,
        whiteSpace: 'nowrap',
      }}
    >
      <Box
        component="span"
        sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: meta.color }}
        aria-hidden="true"
      />
      {overrideLabel || meta.label}
    </Box>
  );
}

const cardSurface = {
  borderRadius: '16px',
  border: '1px solid rgba(255,110,137,0.16)',
  background: 'linear-gradient(135deg, rgba(24,14,28,0.92), rgba(20,16,32,0.9))',
};

export default function DriverDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [kendaraan, setKendaraan] = useState(null);
  const [kerusakans, setKerusakans] = useState([]);
  const [bensins, setBensins] = useState([]);
  const [towings, setTowings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [kRes, krRes, bRes, tRes] = await Promise.allSettled([
        kendaraanService.getAll(),
        kerusakanService.getByDriver(),
        bensinService.getAll({ driver_id: user.id }),
        towingService.getAll({ driver_id: user.id }),
      ]);

      const allFailed = [kRes, krRes, bRes, tRes].every((res) => res.status === 'rejected');
      if (allFailed) {
        throw new Error(kRes.reason?.message || 'Gagal memuat data dashboard');
      }

      if (kRes.status === 'fulfilled' && Array.isArray(kRes.value?.data)) {
        const assigned = kRes.value.data.find((v) => Number(v.driver_id) === Number(user.id));
        setKendaraan(assigned || null);
      }
      if (krRes.status === 'fulfilled' && Array.isArray(krRes.value?.data)) {
        setKerusakans(krRes.value.data);
      }
      if (bRes.status === 'fulfilled' && Array.isArray(bRes.value?.data)) {
        setBensins(bRes.value.data);
      }
      if (tRes.status === 'fulfilled' && Array.isArray(tRes.value?.data)) {
        setTowings(tRes.value.data);
      }
    } catch (err) {
      setError(err.message || 'Gagal memuat data dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, [user.id]);

  const counts = useMemo(() => ({
    kerusakanActive: kerusakans.filter((item) => item.status === 'Pending' || item.status === 'Perbaikan').length,
    bensinPending: bensins.filter((item) => item.status === 'Pending').length,
    towingActive: towings.filter((item) => item.status === 'Pending' || item.status === 'Diproses').length,
  }), [kerusakans, bensins, towings]);

  const unifiedActivities = useMemo(() => {
    const items = [
      ...kerusakans.map((item) => ({
        id: `kerusakan-${item.id}`,
        type: 'kerusakan',
        title: item.kendaraan?.merek || 'Laporan Kerusakan',
        subtitle: item.catatan || 'Pengajuan perbaikan kendaraan',
        status: item.status,
        created_at: item.created_at,
        path: '/driver/report',
      })),
      ...bensins.map((item) => ({
        id: `bensin-${item.id}`,
        type: 'bensin',
        title: `Reimburse Bensin · ${formatIDR(item.nominal)}`,
        subtitle: item.bank ? `${item.bank}${item.no_rekening ? ` • ${item.no_rekening}` : ''}` : (item.kendaraan?.plat_nomor || 'Pengajuan BBM'),
        status: item.status,
        created_at: item.created_at,
        path: '/driver/struk-bensin',
      })),
      ...towings.map((item) => ({
        id: `towing-${item.id}`,
        type: 'towing',
        title: `Towing #${item.id}`,
        subtitle: item.lokasi || 'Permintaan bantuan derek',
        status: item.status,
        created_at: item.created_at,
        path: '/driver/towing',
      })),
    ];

    return sortActivitiesByDate(items);
  }, [kerusakans, bensins, towings]);

  const visibleActivities = useMemo(() => {
    const list = activeTab === 'all'
      ? unifiedActivities
      : unifiedActivities.filter((item) => item.type === activeTab);
    return list.slice(0, 6);
  }, [unifiedActivities, activeTab]);

  const statusSummary = [
    {
      key: 'kerusakan',
      label: 'Kerusakan Aktif',
      value: counts.kerusakanActive,
      color: counts.kerusakanActive > 0 ? '#FF8A8E' : '#F8F3FA',
      path: '/driver/report',
    },
    {
      key: 'bensin',
      label: 'Bensin Pending',
      value: counts.bensinPending,
      color: counts.bensinPending > 0 ? '#FBBF24' : '#F8F3FA',
      path: '/driver/struk-bensin',
    },
    {
      key: 'towing',
      label: 'Towing Berjalan',
      value: counts.towingActive,
      color: counts.towingActive > 0 ? '#38BDF8' : '#F8F3FA',
      path: '/driver/towing',
    },
  ];

  const isVehicleInRepair = kendaraan?.status === 'Perbaikan';

  return (
    <AppLayout hideNavigation>
      <DriverShell activePath="/driver/dashboard">
        {/* Compact operational greeting */}
        <Box sx={{ mb: { xs: 2.25, md: 3 } }}>
          <Typography sx={{ color: '#A99FB4', fontSize: '0.82rem', fontWeight: 500 }}>
            {getTimeSalutation()},
          </Typography>
          <Typography
            component="h1"
            sx={{
              color: '#F8F3FA',
              fontSize: { xs: '1.65rem', sm: '2rem' },
              fontWeight: 900,
              letterSpacing: '-0.035em',
              lineHeight: 1.15,
              mt: 0.15,
            }}
          >
            {user?.username || 'Driver'}
          </Typography>
        </Box>

        {loading && <LoadingSkeleton rows={DASHBOARD_SKELETON_ROWS} height={112} />}
        {error && <ErrorState message={error} onRetry={fetchData} />}

        {!loading && !error && (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 420px) minmax(0, 1fr)' },
              gap: { xs: 2.25, md: 3 },
              alignItems: 'start',
            }}
          >
            {/* Left / Top column: Vehicle Card + Compact Live KPI Strip */}
            <Box sx={{ display: 'grid', gap: 2 }}>
              <Box
                sx={{
                  ...cardSurface,
                  p: { xs: 2.25, sm: 2.75 },
                  background:
                    'radial-gradient(ellipse at 92% 18%, rgba(190,62,78,0.22), transparent 52%), linear-gradient(135deg, rgba(28,16,33,0.96), rgba(19,17,33,0.94))',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1.5,
                    mb: 2,
                  }}
                >
                  <Typography
                    sx={{
                      color: '#B8AFC2',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      letterSpacing: '0.09em',
                      textTransform: 'uppercase',
                    }}
                  >
                    Kendaraan Tugas
                  </Typography>
                  {kendaraan && (
                    <StatusBadge
                      status={kendaraan.status}
                      overrideLabel={isVehicleInRepair ? 'Dalam Bengkel' : 'Siap Beroperasi'}
                    />
                  )}
                </Box>

                {kendaraan ? (
                  <>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 2,
                      }}
                    >
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography
                          component="h2"
                          sx={{
                            color: '#F8F3FA',
                            fontSize: { xs: '1.4rem', sm: '1.58rem' },
                            fontWeight: 850,
                            letterSpacing: '-0.025em',
                            lineHeight: 1.15,
                          }}
                        >
                          {kendaraan.merek}
                        </Typography>

                        <Box
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            mt: 1.1,
                            px: 1.25,
                            py: 0.42,
                            borderRadius: '7px',
                            bgcolor: 'rgba(11,6,18,0.72)',
                            border: '1px solid rgba(255,255,255,0.16)',
                          }}
                        >
                          <Typography
                            sx={{
                              color: '#F8F3FA',
                              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                              fontSize: '0.9rem',
                              fontWeight: 800,
                              letterSpacing: '0.08em',
                              lineHeight: 1.2,
                            }}
                          >
                            {kendaraan.plat_nomor}
                          </Typography>
                        </Box>
                      </Box>

                      <Box
                        sx={{
                          width: { xs: 88, sm: 102 },
                          height: { xs: 64, sm: 74 },
                          flexShrink: 0,
                          borderRadius: '10px',
                          overflow: 'hidden',
                          bgcolor: 'rgba(11,6,18,0.58)',
                          border: '1px solid rgba(255,110,137,0.18)',
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        {kendaraan.gambar ? (
                          <Box
                            component="img"
                            src={kendaraan.gambar}
                            alt={kendaraan.merek}
                            sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                          />
                        ) : (
                          <DirectionsCarOutlinedIcon
                            sx={{ fontSize: 34, color: '#9D8AA0' }}
                            aria-hidden="true"
                          />
                        )}
                      </Box>
                    </Box>

                    {/* Thumb-friendly CTAs */}
                    <Box sx={{ display: 'grid', gap: 1.15, mt: 2.5 }}>
                      <Button
                        fullWidth
                        variant="contained"
                        onClick={() => navigate('/driver/report')}
                        startIcon={<ReportOutlinedIcon sx={{ fontSize: 19 }} />}
                        sx={{
                          minHeight: 48,
                          borderRadius: '11px',
                          textTransform: 'none',
                          fontSize: '0.92rem',
                          fontWeight: 750,
                          color: '#FFFFFF',
                          background: 'linear-gradient(100deg, #E8555A, #D13948)',
                          boxShadow: '0 10px 22px rgba(209,57,72,0.28)',
                          '&:hover': {
                            background: 'linear-gradient(100deg, #D9484D, #BE2F3E)',
                          },
                        }}
                      >
                        Laporkan Kerusakan
                      </Button>

                      <Button
                        fullWidth
                        variant="outlined"
                        onClick={() => navigate('/driver/towing')}
                        startIcon={<LocalShippingOutlinedIcon sx={{ fontSize: 18 }} />}
                        sx={{
                          minHeight: 44,
                          borderRadius: '11px',
                          textTransform: 'none',
                          fontSize: '0.86rem',
                          fontWeight: 650,
                          color: '#E6DEEC',
                          borderColor: 'rgba(255,110,137,0.24)',
                          bgcolor: 'rgba(255,255,255,0.02)',
                          '&:hover': {
                            borderColor: 'rgba(255,110,137,0.46)',
                            bgcolor: 'rgba(255,110,137,0.08)',
                          },
                        }}
                      >
                        Minta Towing Darurat
                      </Button>
                    </Box>
                  </>
                ) : (
                  <Box
                    sx={{
                      py: 3,
                      px: 2,
                      borderRadius: '10px',
                      bgcolor: 'rgba(11,6,18,0.45)',
                      border: '1px dashed rgba(255,110,137,0.25)',
                      textAlign: 'center',
                    }}
                  >
                    <DirectionsCarOutlinedIcon sx={{ fontSize: 32, color: '#8E7D96', mb: 1 }} />
                    <Typography sx={{ color: '#E6DEEC', fontSize: '0.9rem', fontWeight: 650 }}>
                      Belum ada kendaraan ditugaskan
                    </Typography>
                    <Typography sx={{ color: '#9B93A4', fontSize: '0.8rem', mt: 0.4 }}>
                      Hubungi admin armada untuk mendapatkan unit tugas Anda.
                    </Typography>
                  </Box>
                )}
              </Box>

              {/* Compact 3-stat operational strip (no duplicate menu labels) */}
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: 1.25,
                }}
              >
                {statusSummary.map((stat) => (
                  <Box
                    key={stat.key}
                    component="button"
                    type="button"
                    onClick={() => navigate(stat.path)}
                    sx={{
                      ...cardSurface,
                      p: { xs: 1.5, sm: 1.75 },
                      borderRadius: '12px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'border-color 150ms ease, transform 150ms ease',
                      '&:hover': {
                        borderColor: 'rgba(235,92,108,0.4)',
                        transform: 'translateY(-1px)',
                      },
                    }}
                  >
                    <Typography
                      sx={{
                        color: stat.color,
                        fontSize: { xs: '1.5rem', sm: '1.75rem' },
                        fontWeight: 900,
                        lineHeight: 1.05,
                        letterSpacing: '-0.03em',
                      }}
                    >
                      {stat.value}
                    </Typography>
                    <Typography
                      sx={{
                        color: '#9F97A7',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        lineHeight: 1.25,
                        mt: 0.65,
                      }}
                    >
                      {stat.label}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Box>

            {/* Right / Bottom column: Unified Activity Feed */}
            <Box
              sx={{
                ...cardSurface,
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  px: { xs: 2, sm: 2.5 },
                  pt: 2.25,
                  pb: 1.75,
                  borderBottom: '1px solid rgba(255,110,137,0.12)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.5,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                  <Box>
                    <Typography component="h2" sx={{ color: '#F8F3FA', fontSize: '1.04rem', fontWeight: 800 }}>
                      Aktivitas Terakhir
                    </Typography>
                    <Typography sx={{ color: '#9B93A4', fontSize: '0.8rem', mt: 0.2 }}>
                      Status laporan kerusakan, reimburse bensin, dan towing
                    </Typography>
                  </Box>
                  <Typography
                    sx={{
                      color: '#B8AFC2',
                      fontSize: '0.76rem',
                      fontWeight: 650,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {unifiedActivities.length} total
                  </Typography>
                </Box>

                {unifiedActivities.length > 0 && (
                  <Box
                    role="tablist"
                    aria-label="Filter aktivitas driver"
                    sx={{
                      display: 'flex',
                      gap: 0.75,
                      overflowX: 'auto',
                      scrollbarWidth: 'none',
                      '&::-webkit-scrollbar': { display: 'none' },
                    }}
                  >
                    {ACTIVITY_TABS.map((tab) => {
                      const active = activeTab === tab.key;
                      return (
                        <Button
                          key={tab.key}
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActiveTab(tab.key)}
                          sx={{
                            flexShrink: 0,
                            minHeight: 34,
                            minWidth: 0,
                            px: 1.5,
                            py: 0.35,
                            borderRadius: '8px',
                            textTransform: 'none',
                            fontSize: '0.78rem',
                            fontWeight: active ? 750 : 550,
                            color: active ? '#FFFFFF' : '#A99FB4',
                            background: active
                              ? 'linear-gradient(100deg, #7A1533, #520E24)'
                              : 'rgba(255,255,255,0.03)',
                            border: active
                              ? '1px solid rgba(255,110,137,0.34)'
                              : '1px solid rgba(255,255,255,0.06)',
                            '&:hover': {
                              bgcolor: active ? undefined : 'rgba(255,255,255,0.08)',
                              color: '#FFFFFF',
                            },
                          }}
                        >
                          {tab.label}
                        </Button>
                      );
                    })}
                  </Box>
                )}
              </Box>

              {visibleActivities.length === 0 ? (
                <Box sx={{ py: 6, px: 3, textAlign: 'center' }}>
                  <Typography sx={{ color: '#E6DEEC', fontSize: '0.92rem', fontWeight: 650 }}>
                    Belum ada aktivitas
                  </Typography>
                  <Typography sx={{ color: '#9B93A4', fontSize: '0.8rem', mt: 0.4 }}>
                    {activeTab === 'all'
                      ? 'Pengajuan kerusakan, struk bensin, dan towing Anda akan muncul di sini.'
                      : `Belum ada riwayat pada kategori ${activeTab}.`}
                  </Typography>
                </Box>
              ) : (
                <Box
                  component="ul"
                  aria-label="Daftar aktivitas terbaru driver"
                  sx={{ listStyle: 'none', p: 0, m: 0 }}
                >
                  {visibleActivities.map((item, idx) => {
                    const iconMeta = ACTIVITY_ICON[item.type] || ACTIVITY_ICON.kerusakan;
                    const IconComp = iconMeta.icon;
                    return (
                      <Box
                        component="li"
                        key={item.id}
                        sx={{ borderTop: idx > 0 ? '1px solid rgba(255,110,137,0.1)' : 'none' }}
                      >
                        <Box
                          component="button"
                          type="button"
                          onClick={() => navigate(item.path)}
                          sx={{
                            width: '100%',
                            px: { xs: 2, sm: 2.5 },
                            py: 1.8,
                            border: 'none',
                            bgcolor: 'transparent',
                            display: 'flex',
                            alignItems: 'flex-start',
                            justifyContent: 'space-between',
                            gap: 1.5,
                            textAlign: 'left',
                            cursor: 'pointer',
                            transition: 'background-color 140ms ease',
                            '&:hover': { bgcolor: 'rgba(255,110,137,0.06)' },
                            '&:active': { bgcolor: 'rgba(255,110,137,0.1)' },
                          }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.35, minWidth: 0, flex: 1 }}>
                            <Box
                              sx={{
                                width: 36,
                                height: 36,
                                mt: 0.15,
                                borderRadius: '10px',
                                bgcolor: iconMeta.bg,
                                color: iconMeta.color,
                                display: 'grid',
                                placeItems: 'center',
                                flexShrink: 0,
                              }}
                              aria-hidden="true"
                            >
                              <IconComp sx={{ fontSize: 19 }} />
                            </Box>
                            <Box sx={{ minWidth: 0, flex: 1 }}>
                              <Typography
                                noWrap
                                sx={{ color: '#F8F3FA', fontSize: '0.9rem', fontWeight: 700, lineHeight: 1.3 }}
                              >
                                {item.title}
                              </Typography>
                              <Typography
                                noWrap
                                sx={{ color: '#A69CB0', fontSize: '0.8rem', mt: 0.25 }}
                              >
                                {item.subtitle}
                              </Typography>
                              <Typography sx={{ color: '#7D7586', fontSize: '0.73rem', mt: 0.45 }}>
                                {formatShortDate(item.created_at)}
                              </Typography>
                            </Box>
                          </Box>

                          <Box sx={{ flexShrink: 0, pt: 0.2 }}>
                            <StatusBadge status={item.status} />
                          </Box>
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              )}
            </Box>
          </Box>
        )}
      </DriverShell>
    </AppLayout>
  );
}

// [Commit 1/15] Format sapaan dinamis berdasarkan waktu lokal (pagi/siang/sore/malam)
export const getGreetingText = (name) => `${getTimeSalutation()}, ${name || 'Driver'}! Semangat bertugas hari ini.`;

// [Commit 2/15] Helper ekstraksi detail armada kendaraan yang terhubung ke sesi driver
export const getAssignedVehicleSummary = (veh) => (veh ? `${veh.merek} - ${veh.plat_nomor}` : 'Belum ada kendaraan yang ditugaskan');

// [Commit 3/15] Konfigurasi daftar aksi cepat menu driver (kerusakan, bensin, towing)
export const QUICK_ACTIONS = [
  { label: 'Lapor Kerusakan', path: '/driver/report', color: '#E8555A' },
  { label: 'Struk Bensin', path: '/driver/struk-bensin', color: '#FBBF24' },
  { label: 'Request Towing', path: '/driver/towing', color: '#38BDF8' },
];

// [Commit 4/15] Parameter konfigurasi concurrent fetching dashboard via Promise.all
export const DASHBOARD_FETCH_TIMEOUT = 10000;

// [Commit 5/15] Helper sortir riwayat aktivitas pengajuan driver berdasarkan tanggal terbaru
export const sortActivitiesByDate = (list) => [...(list || [])].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

// [Commit 6/15] Mapping status kesiapan kendaraan driver untuk operasional harian
export const VEHICLE_READINESS = { Normal: 'Siap Beroperasi', Perbaikan: 'Sedang Masuk Bengkel' };

// [Commit 7/15] Konstanta jumlah baris skeleton saat proses pemuatan data dashboard driver
export const DASHBOARD_SKELETON_ROWS = 3;
