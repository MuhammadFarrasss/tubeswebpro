import { Box, Button, Collapse, Typography } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlineOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import { formatCurrencyIDR, formatDateLong } from '../../../utils/format';

export default function BillReportCard({ group, expanded, onToggle, onPreview }) {
  return (
    <Box
      component="li"
      sx={{
        borderRadius: '12px',
        border: '1px solid rgba(215, 72, 92, 0.2)',
        background: expanded
          ? 'linear-gradient(125deg, rgba(44, 15, 30, 0.94), rgba(28, 12, 24, 0.92))'
          : 'linear-gradient(115deg, rgba(24, 14, 28, 0.92), rgba(30, 13, 25, 0.86))',
        overflow: 'hidden',
      }}
    >
      <Box sx={{
        px: { xs: 2, sm: 2.75 },
        py: { xs: 1.9, sm: 2.2 },
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        justifyContent: 'space-between',
        gap: 1.75,
      }}>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography sx={{ color: '#F8F3FA', fontSize: { xs: '0.98rem', sm: '1.05rem' }, fontWeight: 750 }}>
            {group.kendaraan?.merek || '-'}
          </Typography>
          <Typography sx={{ color: '#938A9C', fontSize: '0.78rem', mt: 0.25 }}>
            {group.kendaraan?.plat_nomor || '-'}
          </Typography>
          <Box sx={{ mt: 1.25, display: 'flex', flexWrap: 'wrap', gap: { xs: 1.5, sm: 2.5 } }}>
            <PersonLabel icon={<PersonOutlineIcon />} label="Driver" value={group.driver?.username} />
            <PersonLabel icon={<SettingsOutlinedIcon />} label="Mekanik" value={group.mekanik?.username} />
          </Box>
        </Box>

        <Box sx={{
          display: 'flex',
          flexDirection: { xs: 'row', sm: 'column' },
          alignItems: { xs: 'center', sm: 'flex-end' },
          justifyContent: 'space-between',
          gap: 1.15,
        }}>
          <Box component="span" sx={{
            px: 1.5,
            py: 0.42,
            borderRadius: '999px',
            border: '1px solid rgba(232, 92, 102, 0.28)',
            bgcolor: 'rgba(182, 52, 68, 0.24)',
            color: '#F29A9E',
            fontSize: '0.76rem',
            fontWeight: 750,
          }}>
            {formatCurrencyIDR(group.total)}
          </Box>
          <Button
            size="small"
            onClick={onToggle}
            aria-expanded={expanded}
            aria-controls={`detail-${group.key}`}
            endIcon={<ExpandMoreIcon sx={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)' }} />}
            sx={{ p: 0, minWidth: 0, color: '#DF6D70', textTransform: 'none', fontSize: '0.82rem' }}
          >
            {expanded ? 'Sembunyikan' : 'Lihat Detail'}
          </Button>
        </Box>
      </Box>

      <Collapse in={expanded} id={`detail-${group.key}`}>
        <Box sx={{
          px: { xs: 2, sm: 2.75 },
          pb: 2.25,
          pt: 1.5,
          borderTop: '1px solid rgba(255, 110, 137, 0.14)',
          display: 'grid',
          gap: 1.75,
        }}>
          <DetailSection title={`Detail Biaya (${group.items.length})`}>
            <Box sx={{ display: 'grid', gap: 1 }}>
              {group.items.map((bill, index) => (
                <Box key={bill.id} sx={{
                  px: 1.5,
                  py: 1.25,
                  borderRadius: '8px',
                  bgcolor: 'rgba(10, 8, 16, 0.42)',
                  display: 'flex',
                  gap: 1.25,
                }}>
                  <Box sx={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    bgcolor: 'rgba(215, 72, 92, 0.24)',
                    color: '#F29A9E',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}>{index + 1}</Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography sx={{ color: '#F8F3FA', fontSize: '0.85rem', fontWeight: 650 }}>{bill.deskripsi}</Typography>
                    {group.kendala.length > 0 && index === 0 && (
                      <Typography sx={{ color: '#9D95A6', fontSize: '0.78rem', mt: 0.25 }}>
                        Kendala: {group.kendala.map((kendala) => kendala.name).join(', ')}
                      </Typography>
                    )}
                    <Typography sx={{ color: '#F8F3FA', fontSize: '0.84rem', fontWeight: 750, mt: 0.55 }}>
                      {formatCurrencyIDR(bill.nominal)}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </DetailSection>

          <DetailSection title="Bukti Bill">
            {group.images.length ? (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
                {group.images.map((image) => (
                  <Box
                    key={image.id}
                    component="button"
                    type="button"
                    onClick={() => onPreview(image)}
                    aria-label={`Lihat bukti bill ${image.label}`}
                    sx={{ p: 0, border: '1px solid rgba(255,255,255,0.12)', borderRadius: '8px', cursor: 'pointer', maxWidth: 280 }}
                  >
                    <Box component="img" src={image.src} alt={image.label || 'Bukti bill'} sx={{ display: 'block', width: '100%', maxHeight: 160, objectFit: 'cover' }} />
                  </Box>
                ))}
              </Box>
            ) : (
              <Typography sx={{ color: '#8E8699', fontSize: '0.82rem', fontStyle: 'italic' }}>
                Tidak ada bukti bill yang diunggah
              </Typography>
            )}
          </DetailSection>

          <Typography sx={{ textAlign: 'right', color: '#8E8699', fontSize: '0.76rem' }}>
            {formatDateLong(group.latestDate)}
          </Typography>
        </Box>
      </Collapse>
    </Box>
  );
}

function PersonLabel({ icon, label, value }) {
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.6 }}>
      {icon}
      <Typography sx={{ color: '#9D95A6', fontSize: '0.82rem' }}>
        {label}: <Box component="span" sx={{ color: '#D8D1DF', fontWeight: 600 }}>{value || 'N/A'}</Box>
      </Typography>
    </Box>
  );
}

function DetailSection({ title, children }) {
  return (
    <Box sx={{ p: { xs: 1.5, sm: 2 }, borderRadius: '10px', border: '1px solid rgba(220, 75, 90, 0.18)', bgcolor: 'rgba(18, 10, 22, 0.44)' }}>
      <Typography sx={{ color: '#DF6D70', fontSize: '0.8rem', fontWeight: 700, mb: 1.25 }}>{title}</Typography>
      {children}
    </Box>
  );
}
