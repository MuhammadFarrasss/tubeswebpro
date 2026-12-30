import { Box, Button, Collapse, Typography } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlineOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import { formatDateShort } from '../../../utils/format';
import { REPAIR_STATUS_META } from './repairHelpers';

export default function RepairCard({ item, expanded, onToggle, onApprove, showApprove }) {
  const kendalaList = Array.isArray(item.kendala) ? item.kendala : [];
  const status = REPAIR_STATUS_META[item.status] || {
    label: item.status || '-',
    background: 'rgba(255,255,255,0.08)',
    color: '#CBD5E1',
    border: 'rgba(255,255,255,0.14)',
  };

  return (
    <Box component="li" sx={{ borderRadius: '12px', border: '1px solid rgba(215,72,92,0.2)', background: 'linear-gradient(115deg, rgba(24,14,28,0.92), rgba(30,13,25,0.86))', overflow: 'hidden' }}>
      <Box sx={{ px: { xs: 2, sm: 2.75 }, py: { xs: 1.9, sm: 2.15 }, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', gap: 1.75 }}>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography sx={{ color: '#F8F3FA', fontSize: { xs: '0.98rem', sm: '1.05rem' }, fontWeight: 750 }}>{item.kendaraan?.merek || '-'}</Typography>
          <Typography sx={{ color: '#938A9C', fontSize: '0.78rem', mt: 0.3 }}>{item.kendaraan?.plat_nomor || '-'}</Typography>
          <Box sx={{ mt: 1.4, display: 'flex', flexWrap: 'wrap', gap: { xs: 1.5, sm: 2.5 } }}>
            <PersonLabel icon={<PersonOutlineIcon />} label="Driver" value={item.driver?.username} />
            <PersonLabel icon={<SettingsOutlinedIcon />} label="Mekanik" value={item.mekanik?.username} />
          </Box>
        </Box>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'row', sm: 'column' }, alignItems: { xs: 'center', sm: 'flex-end' }, justifyContent: 'space-between', gap: 1.25 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <StatusPill status={status} />
            {showApprove && (
              <Button variant="contained" size="small" startIcon={<CheckCircleIcon />} onClick={() => onApprove(item)} sx={{ borderRadius: '999px', background: 'linear-gradient(100deg,#E84D56,#C93346)' }}>
                Approve
              </Button>
            )}
          </Box>
          <Button size="small" onClick={() => onToggle(item.id)} aria-expanded={expanded} endIcon={<ExpandMoreIcon sx={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)' }} />} sx={{ p: 0, minWidth: 0, color: '#DF6D70', textTransform: 'none' }}>
            {expanded ? 'Tutup Detail' : 'Lihat Detail'}
          </Button>
        </Box>
      </Box>
      <Collapse in={expanded} id={`detail-${item.id}`}>
        <Box sx={{ px: { xs: 2, sm: 2.75 }, pb: 2.25, pt: 1.75, borderTop: '1px solid rgba(255,110,137,0.12)', background: 'rgba(11,7,18,0.32)' }}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mb: kendalaList.length ? 1.75 : 0 }}>
            <Box sx={{ flex: '1 1 260px' }}>
              <DetailLabel>Catatan</DetailLabel>
              <Typography sx={{ color: '#D8D1DF', fontSize: '0.88rem' }}>{item.catatan || '-'}</Typography>
            </Box>
            <Box>
              <DetailLabel>Tanggal Pengajuan</DetailLabel>
              <Typography sx={{ color: '#D8D1DF', fontSize: '0.88rem' }}>{formatDateShort(item.created_at)}</Typography>
            </Box>
          </Box>
          {kendalaList.length > 0 && (
            <Box>
              <DetailLabel>Kendala</DetailLabel>
              <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1 }}>
                {kendalaList.map((kendala, index) => (
                  <Box component="li" key={`${item.id}-${index}`} sx={{ px: 1.6, py: 1.2, borderRadius: '10px', border: '1px solid rgba(220,75,90,0.2)', background: 'rgba(170,43,45,0.08)' }}>
                    <Typography sx={{ color: '#F8F3FA', fontSize: '0.88rem', fontWeight: 650 }}>{kendala.name}</Typography>
                    {kendala.description && <Typography sx={{ color: '#9D95A6', fontSize: '0.8rem', mt: 0.25 }}>{kendala.description}</Typography>}
                  </Box>
                ))}
              </Box>
            </Box>
          )}
        </Box>
      </Collapse>
    </Box>
  );
}

function StatusPill({ status }) {
  return <Box component="span" sx={{ px: 1.45, py: 0.4, borderRadius: '999px', fontSize: '0.76rem', fontWeight: 700, bgcolor: status.background, color: status.color, border: `1px solid ${status.border}` }}>{status.label}</Box>;
}

function PersonLabel({ icon, label, value }) {
  return <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.6 }}>{icon}<Typography sx={{ color: '#9D95A6', fontSize: '0.82rem' }}>{label}: <Box component="span" sx={{ color: '#D8D1DF', fontWeight: 600 }}>{value || 'N/A'}</Box></Typography></Box>;
}

function DetailLabel({ children }) {
  return <Typography sx={{ color: '#8E8699', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', mb: 0.4 }}>{children}</Typography>;
}
