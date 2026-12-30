import { Box, InputAdornment, TextField } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

export default function KendaraanSearch({ search, onSearchChange }) {
  return (
    <Box mb={3}>
      <TextField
        fullWidth
        placeholder="Cari merek atau plat nomor..."
        value={search}
        onChange={onSearchChange}
        aria-label="Cari kendaraan"
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon sx={{ color: '#475569' }} />
            </InputAdornment>
          ),
        }}
        sx={{
          maxWidth: '100%',
          '& .MuiOutlinedInput-root': {
            height: 54,
            borderRadius: '10px',
            backgroundColor: 'rgba(12,15,32,0.72)',
            '& fieldset': { borderColor: 'rgba(255,255,255,0.055)' },
            '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.12)' },
          },
          '& input': { color: '#E5E7EB', fontSize: '0.88rem' },
        }}
      />
    </Box>
  );
}
