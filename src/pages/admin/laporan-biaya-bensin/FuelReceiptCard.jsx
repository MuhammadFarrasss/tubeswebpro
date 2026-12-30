import { Box, Button, Link, Typography } from '@mui/material';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CheckOutlinedIcon from '@mui/icons-material/CheckOutlined';
import LocalGasStationOutlinedIcon from '@mui/icons-material/LocalGasStationOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { formatCurrencyIDR } from '../../../utils/format';
import { formatFuelDate, FUEL_STATUS_META } from './fuelHelpers';

export default function FuelReceiptCard({ item, onPreview, onReimburse }) {
  const completed = item.status === 'Selesai' || item.status === 'Diterima';
  const cancelled = item.status === 'Cancelled';
  const status = FUEL_STATUS_META[item.status] || FUEL_STATUS_META.Pending;

  return (
    <Box component="li" sx={{ px: { xs: 2, sm: 2.5 }, py: { xs: 1.85, sm: 2 }, borderRadius: '12px', border: '1px solid rgba(215,72,92,0.2)', background: 'linear-gradient(115deg,rgba(24,14,28,0.92),rgba(30,13,25,0.86))', display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' }, gap: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0, flex: 1 }}>
        <Box component={item.gambar ? 'button' : 'div'} type={item.gambar ? 'button' : undefined} onClick={item.gambar ? () => onPreview(`Bukti Resi Bensin - ${item.driver?.username || 'Driver'}`, item.gambar) : undefined} sx={{ p: 0, width: 58, height: 58, flexShrink: 0, borderRadius: '10px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)', bgcolor: 'rgba(15,11,22,0.9)', display: 'grid', placeItems: 'center', cursor: item.gambar ? 'pointer' : 'default' }}>
          {item.gambar ? <Box component="img" src={item.gambar} alt="Resi bensin" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <LocalGasStationOutlinedIcon sx={{ color: '#D95356', fontSize: 26 }} />}
        </Box>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
            <Typography sx={{ color: '#F8F3FA', fontSize: '0.98rem', fontWeight: 750 }}>{item.driver?.username || 'N/A'}</Typography>
            <StatusPill status={status} />
            <Typography sx={{ color: '#F29A9E', fontSize: '0.82rem', fontWeight: 700 }}>{formatCurrencyIDR(item.nominal)}</Typography>
          </Box>
          <Box sx={{ mt: 0.7, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.75, color: '#B5ACBE', fontSize: '0.8rem' }}>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.6 }}><AccountBalanceOutlinedIcon sx={{ fontSize: 15, color: '#D96468' }} /><span>{item.bank || 'Rekening belum diisi'}</span></Box>
            {item.no_rekening && <span style={{ fontFamily: 'monospace', color: '#E2DAE8' }}># {item.no_rekening}</span>}
            <span style={{ color: '#8E8699' }}>{formatFuelDate(item.created_at)}</span>
          </Box>
          {completed && item.bukti_reimburse && (
            <Typography sx={{ color: '#8E8699', fontSize: '0.76rem', mt: 0.65 }}>
              <CheckOutlinedIcon sx={{ fontSize: 14, color: '#34D399', mr: 0.5, verticalAlign: 'middle' }} />
              Bukti reimburse telah diupload{' '}
              <Link component="button" type="button" onClick={() => onPreview(`Bukti Transfer Reimburse - ${item.driver?.username || 'Driver'}`, item.bukti_reimburse)} underline="always" sx={{ color: '#DF6D70' }}>Lihat</Link>
            </Typography>
          )}
        </Box>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: { xs: 'row', sm: 'column' }, alignItems: { xs: 'center', sm: 'flex-end' }, justifyContent: 'space-between', gap: 1, flexShrink: 0 }}>
        <Button size="small" disabled={!item.gambar} onClick={() => onPreview(`Bukti Resi Bensin - ${item.driver?.username || 'Driver'}`, item.gambar)} startIcon={<VisibilityOutlinedIcon />} sx={{ color: '#DF7A7F', border: '1px solid rgba(220,75,90,0.25)', borderRadius: '999px', textTransform: 'none' }}>Lihat Bill</Button>
        {item.status === 'Pending' && <Button variant="contained" size="small" onClick={() => onReimburse(item)} startIcon={<CheckCircleIcon />} sx={{ borderRadius: '10px', background: 'linear-gradient(100deg,#EC5E63,#DC4550)', textTransform: 'none' }}>Reimburse</Button>}
        {completed && <ActionBadge color="#34D399" border="rgba(52,211,153,0.26)">Selesai</ActionBadge>}
        {cancelled && <ActionBadge color="#94A3B8" border="rgba(148,163,184,0.2)">Dibatalkan</ActionBadge>}
      </Box>
    </Box>
  );
}

function StatusPill({ status }) {
  return <Box component="span" sx={{ px: 1.2, py: 0.28, borderRadius: '999px', fontSize: '0.72rem', fontWeight: 700, bgcolor: status.background, color: status.color, border: `1px solid ${status.border}` }}>{status.label}</Box>;
}

function ActionBadge({ children, color, border }) {
  return <Box sx={{ px: 1.65, py: 0.45, borderRadius: '10px', border: `1px solid ${border}`, color, fontSize: '0.78rem', fontWeight: 700 }}>{children}</Box>;
}
