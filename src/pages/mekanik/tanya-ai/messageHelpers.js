export const QUICK_PROMPTS = [
  'Mesin overheat saat macet, radiator cepat berkurang airnya',
  'Rem terasa dalam dan berbunyi decit saat mengerem pelan',
  'AC mobil hidup tapi hanya keluar angin panas',
  'Mesin susah distarter di pagi hari, lampu redup saat cranking',
];

export const createUserMessage = (text) => ({
  id: `u-${Date.now()}`,
  role: 'user',
  text,
});

export const createAIMessage = (advice) => ({
  id: `a-${Date.now()}`,
  role: 'ai',
  text: advice || 'Tidak ada saran yang dikembalikan oleh AI.',
});

export const createErrorMessage = (error) => ({
  id: `e-${Date.now()}`,
  role: 'error',
  text: error.message || 'Layanan AI sedang tidak dapat dihubungi.',
});
