import { Box, Button, Link, Typography } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckOutlinedIcon from '@mui/icons-material/CheckOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlineOutlined';
import { formatDateTime, getMapsUrl, TOWING_STATUS_BADGE } from './towingHelpers';

export default function TowingCard({ item, isUpdating, onStatusUpdate }) {
  return (
    <Box
      component="li"
      sx={{
        px: { xs: 2, sm: 2.75 },
        py: { xs: 2, sm: 2.25 },
        borderRadius: '12px',
        border: '1px solid rgba(215, 72, 92, 0.2)',
        background: 'linear-gradient(115deg, rgba(24, 14, 28, 0.92), rgba(30, 13, 25, 0.86))',
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        justifyContent: 'space-between',
        alignItems: { xs: 'stretch', sm: 'flex-start' },
        gap: 2,
        transition: 'border-color 180ms ease',
        '&:hover': { borderColor: 'rgba(235, 92, 108, 0.36)' },
      }}
    >
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.25 }}>
          <Typography
            sx={{
              color: '#F8F3FA',
              fontSize: { xs: '1rem', sm: '1.08rem' },
              fontWeight: 800,
              lineHeight: 1.2,
            }}
          >
            Towing #{item.id}
          </Typography>
          <StatusPill status={item.status} />
          <Link
            href={getMapsUrl(item)}
            target="_blank"
            rel="noopener noreferrer"
            underline="hover"
            sx={{
              color: '#E0686E',
              fontSize: '0.8rem',
              fontWeight: 600,
              '&:hover': { color: '#FF8D92' },
            }}
          >
            Lihat maps
          </Link>
        </Box>

        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, mt: 1.1 }}>
          <PersonOutlineIcon sx={{ fontSize: 15, color: '#D96468' }} aria-hidden="true" />
          <Typography sx={{ color: '#A69CB0', fontSize: '0.82rem' }}>
            Driver:{' '}
            <Box component="span" sx={{ color: '#E6DEEC', fontWeight: 650 }}>
              {item.driver?.username || 'N/A'}
            </Box>
            {item.kendaraan?.merek && (
              <Box component="span" sx={{ color: '#7D7586', ml: 1 }}>
                • {item.kendaraan.merek} ({item.kendaraan.plat_nomor})
              </Box>
            )}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75, mt: 0.85 }}>
          <LocationOnOutlinedIcon
            sx={{ fontSize: 16, color: '#D96468', mt: '2px', flexShrink: 0 }}
            aria-hidden="true"
          />
          <Typography sx={{ color: '#DDD5E4', fontSize: '0.85rem', lineHeight: 1.45 }}>
            {item.lokasi}
          </Typography>
        </Box>

        {item.catatan && (
          <Box
            sx={{
              mt: 1,
              ml: 0.6,
              pl: 1.35,
              borderLeft: '2px solid rgba(220, 82, 92, 0.38)',
            }}
          >
            <Typography
              sx={{
                color: '#B8AFC2',
                fontSize: '0.82rem',
                fontStyle: 'italic',
                lineHeight: 1.4,
              }}
            >
              {item.catatan}
            </Typography>
          </Box>
        )}

        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mt: 1.25 }}>
          <Typography sx={{ color: '#7D7586', fontSize: '0.75rem' }}>
            {formatDateTime(item.created_at)}
          </Typography>
          {item.latitude != null && item.longitude != null && (
            <Typography sx={{ color: '#7D7586', fontSize: '0.75rem', fontFamily: 'monospace' }}>
              {item.latitude.toFixed(5)}, {item.longitude.toFixed(5)}
            </Typography>
          )}
        </Box>
      </Box>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: { xs: 'flex-end', sm: 'flex-end' },
          flexShrink: 0,
          pt: { xs: 0, sm: 0.25 },
        }}
      >
        {item.status === 'Pending' && (
          <Button
            variant="contained"
            size="small"
            disabled={isUpdating}
            onClick={() => onStatusUpdate(item, 'Diproses')}
            startIcon={<ArrowForwardIcon sx={{ fontSize: '0.95rem !important' }} />}
            sx={{
              px: 2,
              py: 0.75,
              borderRadius: '10px',
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '0.82rem',
              background: 'linear-gradient(100deg, #EC5E63, #DC4550)',
              boxShadow: '0 8px 18px rgba(220, 69, 80, 0.26)',
              '&:hover': { background: 'linear-gradient(100deg, #DD4E53, #CB3742)' },
            }}
          >
            {isUpdating ? 'Memproses...' : 'Diproses'}
          </Button>
        )}
        {item.status === 'Diproses' && (
          <Button
            variant="contained"
            size="small"
            disabled={isUpdating}
            onClick={() => onStatusUpdate(item, 'Selesai')}
            startIcon={<CheckOutlinedIcon sx={{ fontSize: '0.95rem !important' }} />}
            sx={{
              px: 2,
              py: 0.75,
              borderRadius: '10px',
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '0.82rem',
              background: 'linear-gradient(100deg, #10B981, #059669)',
              boxShadow: '0 8px 18px rgba(16, 185, 129, 0.24)',
              '&:hover': { background: 'linear-gradient(100deg, #0D9D6D, #047857)' },
            }}
          >
            {isUpdating ? 'Menyimpan...' : 'Selesai'}
          </Button>
        )}
        {item.status === 'Selesai' && (
          <Box
            sx={{
              px: 2,
              py: 0.75,
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              background: 'rgba(255, 255, 255, 0.03)',
              color: '#A69CB0',
              fontSize: '0.82rem',
              fontWeight: 600,
              textAlign: 'center',
              minWidth: 82,
            }}
          >
            Selesai
          </Box>
        )}
        {item.status === 'Cancelled' && (
          <Box
            sx={{
              px: 2,
              py: 0.75,
              borderRadius: '10px',
              border: '1px solid rgba(148, 163, 184, 0.2)',
              background: 'rgba(148, 163, 184, 0.05)',
              color: '#94A3B8',
              fontSize: '0.82rem',
              fontWeight: 600,
              textAlign: 'center',
            }}
          >
            Dibatalkan
          </Box>
        )}
      </Box>
    </Box>
  );
}

function StatusPill({ status }) {
  const config = TOWING_STATUS_BADGE[status] || {
    label: status || '-',
    bg: 'rgba(255, 255, 255, 0.08)',
    color: '#CBD5E1',
    border: 'rgba(255, 255, 255, 0.14)',
  };

  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 1.25,
        py: 0.3,
        borderRadius: '999px',
        fontSize: '0.74rem',
        fontWeight: 700,
        lineHeight: 1.2,
        bgcolor: config.bg,
        color: config.color,
        border: `1px solid ${config.border}`,
        whiteSpace: 'nowrap',
      }}
    >
      {config.label}
    </Box>
  );
}
