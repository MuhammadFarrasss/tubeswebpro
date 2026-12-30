import { Box, Card, Chip, IconButton, Tooltip, Typography } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import { EmptyState, LoadingSkeleton, ErrorState } from '../../../components/StateComponents';

export default function KendaraanTable({
  kendaraan,
  loading,
  error,
  onRetry,
  onEdit,
  onDelete,
}) {
  if (loading) return <LoadingSkeleton rows={5} height={56} />;
  if (error) return <ErrorState message={error} onRetry={onRetry} />;

  if (kendaraan.length === 0) {
    return <EmptyState message="Tidak ada kendaraan ditemukan" />;
  }

  return (
    <Box
      aria-label="Daftar kendaraan"
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'repeat(2, minmax(0, 1fr))',
          lg: 'repeat(3, minmax(0, 1fr))',
        },
        gap: 2,
      }}
    >
      {kendaraan.map((item) => {
        const isRepair = item.status === 'Perbaikan';
        const driverName = item.driver?.username;
        const driverInitial = driverName ? driverName.slice(0, 1).toUpperCase() : '?';

        return (
          <Card
            key={item.id}
            sx={{
              overflow: 'hidden',
              minWidth: 0,
              background: '#111827',
              border: '1px solid rgba(255,255,255,0.055)',
              borderRadius: '10px',
              boxShadow: '0 14px 34px rgba(0,0,0,0.16)',
              transition: 'transform 180ms ease, border-color 180ms ease',
              '&:hover': {
                transform: 'translateY(-3px)',
                borderColor: 'rgba(232,69,69,0.28)',
              },
            }}
          >
            <Box
              sx={{
                height: { xs: 150, sm: 168 },
                position: 'relative',
                display: 'grid',
                placeItems: 'center',
                overflow: 'hidden',
                background: item.gambar
                  ? '#0A0F1A'
                  : 'linear-gradient(135deg, rgba(20,29,47,0.96), rgba(12,18,31,0.98))',
              }}
            >
              {item.gambar ? (
                <Box component="img" src={item.gambar} alt={`Kendaraan ${item.merek}`} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <>
                  <Box sx={{
                    position: 'absolute',
                    width: 210,
                    height: 210,
                    borderRadius: '50%',
                    background: isRepair ? 'rgba(232,69,69,0.09)' : 'rgba(59,130,246,0.08)',
                    filter: 'blur(18px)',
                  }} />
                  <DirectionsCarIcon sx={{ position: 'relative', fontSize: 82, color: 'rgba(148,163,184,0.32)' }} aria-hidden="true" />
                </>
              )}
            </Box>

            <Box sx={{ p: '16px 16px 14px' }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
                <Box sx={{ minWidth: 0 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.25, minWidth: 0 }}>
                    <Typography noWrap sx={{ color: '#F8FAFC', fontWeight: 850, fontSize: '0.96rem' }}>
                      {item.merek}
                    </Typography>
                    <Chip
                      label={item.status}
                      size="small"
                      sx={{
                        height: 18,
                        background: isRepair ? 'rgba(239,68,68,0.14)' : 'rgba(239,68,68,0.10)',
                        color: '#F87171',
                        border: '1px solid rgba(239,68,68,0.20)',
                        fontWeight: 800,
                        fontSize: '0.58rem',
                        '& .MuiChip-label': { px: 0.75 },
                      }}
                    />
                  </Box>
                  <Typography sx={{ color: '#94A3B8', fontFamily: 'monospace', fontWeight: 700, fontSize: '0.76rem' }}>
                    {item.plat_nomor}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 0.25, flexShrink: 0 }}>
                  <Tooltip title="Edit kendaraan">
                    <IconButton size="small" onClick={() => onEdit(item)} aria-label={`Edit kendaraan ${item.merek}`} sx={{ color: '#60A5FA', '&:hover': { background: 'rgba(59,130,246,0.12)' } }}>
                      <EditIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Hapus kendaraan">
                    <IconButton size="small" onClick={() => onDelete(item.id)} aria-label={`Hapus kendaraan ${item.merek}`} sx={{ color: '#F87171', '&:hover': { background: 'rgba(239,68,68,0.12)' } }}>
                      <DeleteIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>

              <Box sx={{ mt: 1.25, pt: 1.25, borderTop: '1px solid rgba(255,255,255,0.055)', display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 34, height: 34, flexShrink: 0, borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'linear-gradient(135deg,#C62E22,#F16A5D)', color: '#FFFFFF', fontSize: '0.78rem', fontWeight: 900 }}>
                  {driverInitial}
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography noWrap sx={{ color: '#E5E7EB', fontSize: '0.78rem', fontWeight: 750 }}>
                    {driverName || 'Belum ditugaskan'}
                  </Typography>
                  <Typography sx={{ color: '#64748B', fontSize: '0.68rem', lineHeight: 1.2 }}>
                    {driverName ? 'Driver' : 'Tanpa driver'}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Card>
        );
      })}
    </Box>
  );
}
