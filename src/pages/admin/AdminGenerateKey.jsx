import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Box, Button, FormControl, IconButton, InputAdornment, MenuItem,
  Select, TextField, Tooltip, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import FilterListIcon from '@mui/icons-material/FilterList';
import KeyIcon from '@mui/icons-material/Key';
import RefreshIcon from '@mui/icons-material/Refresh';
import SearchIcon from '@mui/icons-material/Search';
import { toast } from 'react-toastify';
import AppLayout from '../../components/AppLayout';
import AdminTopBar from '../../components/AdminTopBar';
import { userService } from '../../services/api';
import UserDialogs from './generate-key/UserDialogs';
import UserTable from './generate-key/UserTable';
import { generateKey, ROLES, validateUserForm } from './generate-key/userHelpers';

const EMPTY_FORM = { username: '', role: 'Driver', key: '' };

export default function AdminGenerateKey() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const searchTimer = useRef(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [resetTarget, setResetTarget] = useState(null);
  const [resetKey, setResetKey] = useState('');
  const [resetting, setResetting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [newKey, setNewKey] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);

  const fetchData = useCallback(async (query = '', role = 'all') => {
    setLoading(true);
    setError('');
    try {
      const response = await userService.getAll({ search: query, role });
      setUsers(response.data);
    } catch {
      setError('Gagal memuat data user');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    userService.getAll({ search: '', role: 'all' })
      .then((response) => {
        if (active) setUsers(response.data);
      })
      .catch(() => {
        if (active) setError('Gagal memuat data user');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => () => clearTimeout(searchTimer.current), []);

  const handleSearch = (value) => {
    setSearch(value);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => fetchData(value, filterRole), 400);
  };

  const handleRoleFilter = (event, value) => {
    const role = value || 'all';
    setFilterRole(role);
    fetchData(search, role);
  };

  const openCreate = () => {
    setForm({ ...EMPTY_FORM, key: generateKey() });
    setEditTarget(null);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (user) => {
    setForm({ username: user.username, role: user.role, key: '' });
    setEditTarget(user);
    setFormErrors({});
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditTarget(null);
    setFormErrors({});
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = validateUserForm(form, Boolean(editTarget));
    if (Object.keys(errors).length) {
      setFormErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      if (editTarget) {
        await userService.update(editTarget.id, form);
        toast.success('User berhasil diperbarui');
      } else {
        await userService.create(form);
        toast.success('User berhasil dibuat');
      }
      setNewKey(form.key);
      closeModal();
      fetchData(search, filterRole);
    } catch (submitError) {
      toast.error(submitError.message || 'Terjadi kesalahan');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await userService.remove(deleteId);
      toast.success('User berhasil dihapus');
      setDeleteId(null);
      fetchData(search, filterRole);
    } catch (deleteError) {
      toast.error(deleteError.message || 'Gagal menghapus user');
    }
  };

  const handleResetKey = async () => {
    if (!resetTarget) return;
    const key = generateKey();
    setResetting(true);
    try {
      await userService.update(resetTarget.id, {
        username: resetTarget.username,
        role: resetTarget.role,
        key,
      });
      setResetKey(key);
      toast.success('Key berhasil direset. Simpan key baru.');
      fetchData(search, filterRole);
    } catch (resetError) {
      toast.error(resetError.message || 'Gagal mereset key');
    } finally {
      setResetting(false);
    }
  };

  const closeResetDialog = () => {
    if (resetting) return;
    setResetTarget(null);
    setResetKey('');
  };

  return (
    <AppLayout hideNavigation>
      <Box component="main" sx={{
        minHeight: '100vh',
        background: 'radial-gradient(ellipse at 100% 0%, rgba(119,17,48,0.32), transparent 34%), radial-gradient(ellipse at 0% 100%, rgba(64,22,93,0.17), transparent 38%), #0B0612',
      }}>
        <AdminTopBar activePath="/admin/generate-key" />
        <Box component="section" aria-label="Generate Key User" sx={{ maxWidth: 1180, mx: 'auto', px: { xs: 1.5, sm: 2 }, pt: 1.5, pb: 5 }}>
          <Hero onCreate={openCreate} />

          <Box sx={{
            mt: 3,
            overflow: 'hidden',
            border: '1px solid rgba(255,110,137,0.14)',
            borderRadius: '18px',
            background: 'linear-gradient(145deg, rgba(17,19,37,0.98), rgba(15,13,28,0.98))',
          }}>
            <TableHeader count={loading ? null : users.length} />
            <Toolbar
              search={search}
              filterRole={filterRole}
              onSearch={handleSearch}
              onRoleFilter={handleRoleFilter}
              onRefresh={() => fetchData(search, filterRole)}
            />
            <UserTable
              users={users}
              loading={loading}
              error={error}
              onRetry={() => fetchData(search, filterRole)}
              onEdit={openEdit}
              onReset={(user) => {
                setResetKey('');
                setResetTarget(user);
              }}
              onDelete={setDeleteId}
            />
          </Box>
        </Box>

        <UserDialogs
          modalOpen={modalOpen}
          editTarget={editTarget}
          form={form}
          formErrors={formErrors}
          submitting={submitting}
          newKey={newKey}
          resetTarget={resetTarget}
          resetKey={resetKey}
          resetting={resetting}
          deleteId={deleteId}
          onFormChange={setForm}
          onCloseModal={closeModal}
          onSubmit={handleSubmit}
          onCloseNewKey={() => setNewKey('')}
          onResetKey={handleResetKey}
          onCloseReset={closeResetDialog}
          onCloseDelete={() => setDeleteId(null)}
          onDelete={handleDelete}
        />
      </Box>
    </AppLayout>
  );
}

function Hero({ onCreate }) {
  return (
    <Box sx={{
      minHeight: 200,
      px: { xs: 2.25, sm: 3.5 },
      py: { xs: 2.5, sm: 3.25 },
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 2,
      border: '1px solid rgba(255,110,137,0.16)',
      borderRadius: '18px',
      background: 'radial-gradient(ellipse at 90% 30%, rgba(213,48,85,0.18), transparent 46%), linear-gradient(120deg, rgba(34,22,43,0.98), rgba(19,22,39,0.98))',
    }}>
      <Box sx={{ minWidth: 0, flex: '1 1 420px' }}>
        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.8, px: 1.2, py: 0.55, mb: 2, border: '1px solid rgba(255,110,137,0.2)', borderRadius: '999px', color: '#FF8D9A', background: 'rgba(255,82,107,0.08)', fontSize: '0.8rem', fontWeight: 700 }}>
          <Box component="span" sx={{ color: '#20D890' }}>●</Box> Active
        </Box>
        <Typography component="h1" sx={{
          fontSize: { xs: '2.6rem', sm: '3.2rem', md: '3.6rem' },
          lineHeight: 1.08,
          fontWeight: 900,
          letterSpacing: '-0.05em',
          color: '#FF7C87',
          background: 'linear-gradient(95deg,#FFF6F8 4%,#FF6D79 68%,#F34758 100%)',
          backgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          Generate Key
        </Typography>
        <Typography sx={{ mt: 1.1, color: '#C27580', fontSize: { xs: '1rem', sm: '1.1rem' } }}>
          Buat dan kelola kunci akses untuk user dengan mudah dan aman.
        </Typography>
      </Box>
      <Button variant="contained" startIcon={<AddIcon />} endIcon={<ArrowForwardIcon />} onClick={onCreate} aria-label="Tambah user baru" sx={{
        minHeight: 48,
        px: 2.5,
        borderRadius: '13px',
        color: '#FFF',
        background: 'linear-gradient(100deg,#F14654,#FF6D75)',
        fontSize: '0.9rem',
        fontWeight: 750,
        '&:hover': { background: 'linear-gradient(100deg,#D9394B,#E84149)' },
      }}>
        Tambah User
      </Button>
    </Box>
  );
}

function TableHeader({ count }) {
  return (
    <Box sx={{ px: { xs: 2, sm: 2.5 }, py: 1.75, display: 'flex', alignItems: 'center', gap: 1.5, borderBottom: '1px solid rgba(255,110,137,0.12)' }}>
      <Box sx={{ width: 42, height: 42, flexShrink: 0, display: 'grid', placeItems: 'center', border: '1px solid rgba(255,105,126,0.24)', borderRadius: '12px', color: '#FF858D', background: 'rgba(255,82,107,0.08)' }}>
        <KeyIcon />
      </Box>
      <Box>
        <Typography sx={{ color: '#F8F3FA', fontSize: '1.2rem', fontWeight: 800, lineHeight: 1.2 }}>Daftar User</Typography>
        <Typography sx={{ color: '#C27580', fontSize: '0.8rem', mt: 0.35 }}>
          {count === null ? 'Memuat data user...' : `${count} user ditampilkan`}
        </Typography>
      </Box>
    </Box>
  );
}

function Toolbar({ search, filterRole, onSearch, onRoleFilter, onRefresh }) {
  return (
    <Box sx={{
      px: { xs: 2, sm: 2.5 },
      py: 1.4,
      display: 'flex',
      alignItems: 'center',
      gap: 1.25,
      flexWrap: { xs: 'wrap', sm: 'nowrap' },
      borderBottom: '1px solid rgba(255,110,137,0.12)',
      background: 'rgba(255,255,255,0.015)',
    }}>
      <TextField
        placeholder="Cari username..."
        value={search}
        onChange={(event) => onSearch(event.target.value)}
        aria-label="Cari user"
        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: '#A16C7A' }} /></InputAdornment> }}
        sx={{
          flex: 1,
          minWidth: { xs: '100%', sm: 220 },
          '& .MuiOutlinedInput-root': {
            height: 46,
            color: '#F8F3FA',
            borderRadius: '12px',
            background: 'rgba(255,255,255,0.025)',
            '& fieldset': { borderColor: 'rgba(255,110,137,0.18)' },
            '&:hover fieldset': { borderColor: 'rgba(255,110,137,0.36)' },
          },
          '& input': { fontSize: '0.88rem' },
        }}
      />
      <FormControl size="small" sx={{
        width: { xs: '100%', sm: 190 },
        flexShrink: 0,
        '& .MuiOutlinedInput-root': {
          height: 46,
          color: '#F8F3FA',
          borderRadius: '12px',
          background: 'rgba(255,255,255,0.025)',
          '& fieldset': { borderColor: 'rgba(255,110,137,0.18)' },
        },
      }}>
        <Select
          value={filterRole}
          onChange={onRoleFilter}
          aria-label="Filter berdasarkan role"
          startAdornment={<InputAdornment position="start"><FilterListIcon sx={{ color: '#A16C7A', fontSize: 17 }} /></InputAdornment>}
          sx={{ fontSize: '0.86rem' }}
        >
          <MenuItem value="all">Semua Role</MenuItem>
          {ROLES.map((role) => <MenuItem key={role} value={role}>{role}</MenuItem>)}
        </Select>
      </FormControl>
      <Tooltip title="Refresh data">
        <IconButton onClick={onRefresh} aria-label="Refresh data" sx={{
          width: 46,
          height: 46,
          flexShrink: 0,
          color: '#FF8795',
          border: '1px solid rgba(255,110,137,0.18)',
          borderRadius: '12px',
        }}>
          <RefreshIcon />
        </IconButton>
      </Tooltip>
    </Box>
  );
}
