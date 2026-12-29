import React, { useRef, useState } from 'react';
import AppLayout from '../../components/AppLayout';
import MekanikShell from '../../components/MekanikShell';
import { aiService } from '../../services/api';
import {
  Box,
  Button,
  CircularProgress,
  TextField,
  Typography,
} from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import { toast } from 'react-toastify';

const QUICK_PROMPTS = [
  'Mesin overheat saat macet, radiator cepat berkurang airnya',
  'Rem terasa dalam dan berbunyi decit saat mengerem pelan',
  'AC mobil hidup tapi hanya keluar angin panas',
  'Mesin susah distarter di pagi hari, lampu redup saat cranking',
];

export default function MekanikTanyaAI() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  const sendPrompt = async (rawText) => {
    const text = (rawText ?? input).trim();
    if (text.length < 10) {
      toast.error('Tuliskan keluhan minimal 10 karakter agar AI bisa menganalisis');
      return;
    }
    if (text.length > 1200) {
      toast.error('Pertanyaan maksimal 1200 karakter');
      return;
    }

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await aiService.getRepairAdvice(text);
      const aiMsg = {
        id: `a-${Date.now()}`,
        role: 'ai',
        text: data?.advice || 'Tidak ada saran yang dikembalikan oleh AI.',
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const errMsg = {
        id: `e-${Date.now()}`,
        role: 'error',
        text: err.message || 'Layanan AI sedang tidak dapat dihubungi.',
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, 60);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!loading) void sendPrompt();
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (!loading) void sendPrompt();
    }
  };

  return (
    <AppLayout hideNavigation>
      <MekanikShell activePath="/mekanik/tanya-ai">
        <Box sx={{ maxWidth: 820, mx: 'auto', display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {/* Header banner */}
          <Box
            sx={{
              px: { xs: 2.25, sm: 3.25 },
              py: { xs: 2.5, sm: 3 },
              borderRadius: '18px',
              border: '1px solid rgba(255,110,137,0.18)',
              background:
                'radial-gradient(ellipse at 82% 40%, rgba(190,62,78,0.28), transparent 50%), linear-gradient(120deg, rgba(28,16,33,0.96), rgba(19,20,36,0.95))',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', sm: 'center' },
              flexWrap: 'wrap',
              gap: 2,
            }}
          >
            <Box>
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.75,
                  px: 1.2,
                  py: 0.38,
                  mb: 1.5,
                  borderRadius: '999px',
                  border: '1px solid rgba(255,110,137,0.24)',
                  bgcolor: 'rgba(130,32,56,0.24)',
                  color: '#F29A9E',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                }}
              >
                <AutoAwesomeIcon sx={{ fontSize: 14 }} />
                Asisten Diagnosa AI
              </Box>
              <Typography
                component="h1"
                sx={{
                  color: '#F8F3FA',
                  fontSize: { xs: '1.75rem', sm: '2.25rem' },
                  fontWeight: 900,
                  letterSpacing: '-0.035em',
                  lineHeight: 1.1,
                }}
              >
                Tanya{' '}
                <Box
                  component="span"
                  sx={{
                    background: 'linear-gradient(95deg, #FF7A7A 0%, #EE5258 100%)',
                    backgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  AI
                </Box>
              </Typography>
              <Typography sx={{ color: '#9F97A7', fontSize: '0.9rem', mt: 0.75 }}>
                Tanyakan gejala kerusakan kendaraan untuk ringkasan kemungkinan penyebab & langkah aman.
              </Typography>
            </Box>

            {messages.length > 0 && (
              <Button
                size="small"
                onClick={() => setMessages([])}
                startIcon={<DeleteOutlineIcon fontSize="small" />}
                sx={{
                  textTransform: 'none',
                  color: '#B8AFC2',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: '999px',
                  px: 1.6,
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.06)', color: '#FFFFFF' },
                }}
              >
                Bersihkan Chat
              </Button>
            )}
          </Box>

          {/* Conversation panel */}
          <Box
            sx={{
              minHeight: { xs: 320, sm: 380 },
              maxHeight: { xs: '55vh', sm: '52vh' },
              overflowY: 'auto',
              p: { xs: 2, sm: 2.5 },
              borderRadius: '16px',
              border: '1px solid rgba(255,110,137,0.14)',
              background: 'rgba(19,12,26,0.72)',
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
            }}
          >
            {messages.length === 0 ? (
              <Box sx={{ my: 'auto', textAlign: 'center', py: 3 }}>
                <AutoAwesomeIcon sx={{ fontSize: 38, color: '#D96468', mb: 1.25 }} aria-hidden="true" />
                <Typography sx={{ color: '#F8F3FA', fontSize: '0.98rem', fontWeight: 700 }}>
                  Pilih contoh keluhan atau ketik langsung di bawah
                </Typography>
                <Typography sx={{ color: '#9B93A4', fontSize: '0.8rem', mt: 0.4, mb: 2.5 }}>
                  Jawaban dihasilkan secara real-time oleh Groq AI (`POST /api/ai/repair-advice`).
                </Typography>

                <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1 }}>
                  {QUICK_PROMPTS.map((prompt) => (
                    <Button
                      key={prompt}
                      size="small"
                      disabled={loading}
                      onClick={() => void sendPrompt(prompt)}
                      sx={{
                        px: 1.6,
                        py: 0.75,
                        borderRadius: '10px',
                        textTransform: 'none',
                        fontSize: '0.8rem',
                        fontWeight: 550,
                        color: '#E6DEEC',
                        bgcolor: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,110,137,0.18)',
                        textAlign: 'left',
                        '&:hover': {
                          bgcolor: 'rgba(255,110,137,0.12)',
                          borderColor: 'rgba(255,110,137,0.38)',
                        },
                      }}
                    >
                      {prompt}
                    </Button>
                  ))}
                </Box>
              </Box>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === 'user';
                const isError = msg.role === 'error';
                return (
                  <Box
                    key={msg.id}
                    sx={{
                      alignSelf: isUser ? 'flex-end' : 'flex-start',
                      maxWidth: { xs: '92%', sm: '82%' },
                      px: 2,
                      py: 1.45,
                      borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                      bgcolor: isUser
                        ? 'rgba(182,48,68,0.34)'
                        : isError
                          ? 'rgba(239,68,68,0.12)'
                          : 'rgba(255,255,255,0.05)',
                      border: isUser
                        ? '1px solid rgba(255,110,137,0.3)'
                        : isError
                          ? '1px solid rgba(239,68,68,0.32)'
                          : '1px solid rgba(255,255,255,0.08)',
                    }}
                  >
                    <Typography
                      sx={{
                        color: isUser ? '#F29A9E' : isError ? '#FCA5A5' : '#34D399',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                        mb: 0.45,
                      }}
                    >
                      {isUser ? 'Anda' : isError ? 'Error' : 'Saran AI'}
                    </Typography>
                    <Typography
                      sx={{
                        color: isError ? '#FECACA' : '#F3ECF6',
                        fontSize: '0.88rem',
                        lineHeight: 1.6,
                        whiteSpace: 'pre-wrap',
                      }}
                    >
                      {msg.text}
                    </Typography>
                  </Box>
                );
              })
            )}

            {loading && (
              <Box
                sx={{
                  alignSelf: 'flex-start',
                  px: 2,
                  py: 1.35,
                  borderRadius: '16px 16px 16px 4px',
                  bgcolor: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.25,
                }}
              >
                <CircularProgress size={16} sx={{ color: '#FF7A7A' }} />
                <Typography sx={{ color: '#B8AFC2', fontSize: '0.84rem' }}>
                  Menganalisis keluhan kendaraan...
                </Typography>
              </Box>
            )}
            <Box ref={bottomRef} />
          </Box>

          {/* Input bar */}
          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{
              p: 1.5,
              borderRadius: '16px',
              border: '1px solid rgba(255,110,137,0.18)',
              background: 'rgba(24,14,28,0.9)',
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              gap: 1.25,
              alignItems: { xs: 'stretch', sm: 'flex-end' },
            }}
          >
            <TextField
              fullWidth
              multiline
              maxRows={4}
              minRows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              placeholder="Jelaskan gejala kerusakan (min. 10 karakter)..."
              inputProps={{ maxLength: 1200 }}
              helperText={`${input.length}/1200 karakter · Tekan Enter untuk kirim`}
              FormHelperTextProps={{ sx: { color: '#7D7586', fontSize: '0.72rem', mt: 0.5, ml: 0.5 } }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  color: '#F8F3FA',
                  borderRadius: '12px',
                  bgcolor: 'rgba(11,6,18,0.55)',
                  '& fieldset': { borderColor: 'rgba(255,255,255,0.09)' },
                  '&:hover fieldset': { borderColor: 'rgba(255,110,137,0.28)' },
                  '&.Mui-focused fieldset': { borderColor: 'rgba(235,92,108,0.55)' },
                },
                '& textarea::placeholder': { color: '#7D7586', opacity: 1 },
              }}
            />

            <Button
              type="submit"
              variant="contained"
              disabled={loading || input.trim().length < 10}
              endIcon={<ArrowForwardIcon sx={{ fontSize: '1rem !important' }} />}
              sx={{
                minHeight: 46,
                px: 2.5,
                mb: { xs: 0, sm: '22px' },
                borderRadius: '12px',
                textTransform: 'none',
                fontWeight: 750,
                flexShrink: 0,
                background: 'linear-gradient(100deg, #EC5E63, #C93346)',
                '&:hover': { background: 'linear-gradient(100deg, #DD4E53, #B8293C)' },
                '&.Mui-disabled': {
                  color: 'rgba(255,255,255,0.45)',
                  background: 'rgba(255,255,255,0.08)',
                },
              }}
            >
              Kirim
            </Button>
          </Box>
        </Box>
      </MekanikShell>
    </AppLayout>
  );
}

