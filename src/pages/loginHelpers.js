export const LOGIN_CONSTRAINTS = { MIN_USER_LEN: 3, EXACT_KEY_LEN: 8 };
export const KEY_VISIBILITY_LABEL = (visible) => visible ? 'Sembunyikan key akses' : 'Tampilkan key akses';
export const validateLoginInput = (username, key) => {
  if (!username || username.trim().length < LOGIN_CONSTRAINTS.MIN_USER_LEN) return 'Username minimal 3 karakter';
  if (!key || key.trim().length !== LOGIN_CONSTRAINTS.EXACT_KEY_LEN) return 'Key akses harus tepat 8 karakter';
  return null;
};
export const LOGIN_SUCCESS_MSG = (name, role) => `Selamat datang kembali, ${name}! Masuk sebagai ${role}.`;
export const BACK_BUTTON_LABEL = 'Kembali ke Pemilihan Role';
