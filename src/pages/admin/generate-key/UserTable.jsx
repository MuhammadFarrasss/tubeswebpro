import {
  Avatar, Box, Button, Chip, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Typography,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import KeyIcon from '@mui/icons-material/Key';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import { EmptyState, LoadingSkeleton, ErrorState } from '../../../components/StateComponents';
import { ROLE_COLORS } from './userHelpers';

export default function UserTable({
  users,
  loading,
  error,
  onRetry,
  onEdit,
  onReset,
  onDelete,
}) {
  if (loading) {
    return <Box sx={{ p: 2.5 }}><LoadingSkeleton rows={5} height={56} /></Box>;
  }

  if (error) {
    return <Box sx={{ p: 2.5 }}><ErrorState message={error} onRetry={onRetry} /></Box>;
  }

  return (
    <TableContainer sx={{ maxWidth: '100%' }}>
      <Table aria-label="Tabel daftar user" sx={{ minWidth: 760 }}>
        <TableHead>
          <TableRow sx={{ background: 'rgba(255,255,255,0.025)' }}>
            {['Username', 'Role', 'Key Akses', 'Aksi'].map((heading) => (
              <TableCell key={heading} sx={{
                py: 1.5,
                color: '#FF818F',
                fontWeight: 750,
                borderBottom: '1px solid rgba(255,110,137,0.12)',
                fontSize: '0.78rem',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
              }}>
                {heading}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {users.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} sx={{ border: 0 }}>
                <EmptyState message="Tidak ada user ditemukan" />
              </TableCell>
            </TableRow>
          ) : users.map((user) => {
            const roleColor = ROLE_COLORS[user.role] || {};
            return (
              <TableRow key={user.id} hover sx={{
                '&:hover': { background: 'rgba(255,255,255,0.025)' },
                '& td': { borderBottom: '1px solid rgba(255,110,137,0.08)' },
                '&:last-child td': { borderBottom: 0 },
              }}>
                <TableCell sx={{ py: 1.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.4 }}>
                    <Avatar sx={{ width: 40, height: 40, bgcolor: '#F04F60', color: '#FFF', fontWeight: 800, fontSize: '0.9rem' }}>
                      {user.username?.[0]?.toUpperCase() || 'U'}
                    </Avatar>
                    <Typography sx={{ color: '#F8F3FA', fontSize: '0.94rem', fontWeight: 700 }}>
                      {user.username}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip label={user.role} size="small" sx={{
                    px: 0.45,
                    background: roleColor.bg,
                    color: roleColor.color,
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    border: '1px solid rgba(255,110,137,0.14)',
                  }} />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.8, px: 1.2, py: 0.65, border: '1px solid rgba(255,110,137,0.14)', borderRadius: '10px', color: '#FF8996', background: 'rgba(255,82,107,0.055)', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                    <KeyIcon sx={{ fontSize: 15 }} />
                    Tersimpan aman
                  </Box>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Button size="small" startIcon={<ShuffleIcon />} onClick={() => onReset(user)} aria-label={`Reset key user ${user.username}`} sx={{ color: '#FF8996', px: 1.2, background: 'rgba(255,82,107,0.08)', '&:hover': { background: 'rgba(255,82,107,0.16)' } }}>
                      Reset Key
                    </Button>
                    <Button size="small" startIcon={<EditIcon />} onClick={() => onEdit(user)} aria-label={`Edit user ${user.username}`} sx={{ color: '#FF8996', px: 1.2, background: 'rgba(255,82,107,0.08)', '&:hover': { background: 'rgba(255,82,107,0.16)' } }}>
                      Update
                    </Button>
                    <Button size="small" startIcon={<DeleteIcon />} onClick={() => onDelete(user.id)} aria-label={`Hapus user ${user.username}`} sx={{ color: '#FF8996', px: 1.2, background: 'rgba(255,82,107,0.08)', '&:hover': { background: 'rgba(255,82,107,0.16)' } }}>
                      Hapus
                    </Button>
                  </Box>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
