import { Box, Dialog, DialogContent, DialogTitle, IconButton, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

export default function BillImagePreview({ image, onClose }) {
  return (
    <Dialog
      open={Boolean(image)}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            background: '#161122',
            border: '1px solid rgba(255,110,137,0.2)',
            borderRadius: '16px',
            color: '#F8F3FA',
          },
        },
      }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
        <Typography sx={{ fontWeight: 700, fontSize: '0.98rem' }}>Bukti Bill</Typography>
        <IconButton onClick={onClose} aria-label="Tutup pratinjau" size="small" sx={{ color: '#9D95A6' }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        {image && (
          <Box
            component="img"
            src={image.src}
            alt={image.label || 'Bukti bill'}
            sx={{ width: '100%', maxHeight: '72vh', objectFit: 'contain', borderRadius: '8px' }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
