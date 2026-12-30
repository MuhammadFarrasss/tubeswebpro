export const ROLES = ['Admin', 'Driver', 'Mekanik'];

export const ROLE_COLORS = {
  Admin: { bg: 'rgba(255,82,107,0.12)', color: '#FF8795' },
  Driver: { bg: 'rgba(255,82,107,0.12)', color: '#FF8795' },
  Mekanik: { bg: 'rgba(255,82,107,0.12)', color: '#FF8795' },
};

export function generateKey() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const key = [];
  const randomBytes = new Uint8Array(16);

  while (key.length < 8) {
    crypto.getRandomValues(randomBytes);
    for (const byte of randomBytes) {
      if (byte < 252) key.push(chars[byte % chars.length]);
      if (key.length === 8) break;
    }
  }

  return key.join('');
}

export function validateUserForm(form, isEdit) {
  const errors = {};

  if (!form.username.trim()) {
    errors.username = 'Username wajib diisi';
  } else if (form.username.length < 3) {
    errors.username = 'Minimal 3 karakter';
  } else if (!/^[a-z0-9_]+$/i.test(form.username)) {
    errors.username = 'Hanya huruf, angka, underscore';
  }

  if ((!isEdit || form.key.trim()) && !/^[A-Z0-9]{8}$/.test(form.key)) {
    errors.key = 'Key harus tepat 8 karakter alfanumerik';
  }

  if (!form.role) errors.role = 'Role wajib dipilih';
  return errors;
}
