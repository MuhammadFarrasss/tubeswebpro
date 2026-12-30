import { Box, Button, IconButton, Typography } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

export default function RepairPagination({ page, totalPages, rangeStart, rangeEnd, totalItems, pageNumbers, onPageChange }) {
  return (
    <Box sx={{ mt: 3.5, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
      <Typography sx={{ color: '#9B93A4', fontSize: '0.84rem' }}>Menampilkan {rangeStart}-{rangeEnd} dari {totalItems} kendaraan</Typography>
      <Box role="navigation" aria-label="Pagination kendaraan" sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
        <IconButton size="small" disabled={page <= 1} onClick={() => onPageChange(page - 1)} aria-label="Halaman sebelumnya"><ChevronLeftIcon /></IconButton>
        {pageNumbers.map((number) => typeof number === 'string'
          ? <Typography key={number} sx={{ px: 0.5, color: '#7D7586' }}>...</Typography>
          : <Button key={number} onClick={() => onPageChange(number)} aria-current={number === page ? 'page' : undefined} sx={{ minWidth: 34, width: 34, height: 34, p: 0, color: number === page ? '#fff' : '#9B93A4', background: number === page ? 'linear-gradient(135deg,#DC4C4E,#C93A44)' : 'transparent' }}>{number}</Button>)}
        <IconButton size="small" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} aria-label="Halaman berikutnya"><ChevronRightIcon /></IconButton>
      </Box>
    </Box>
  );
}
