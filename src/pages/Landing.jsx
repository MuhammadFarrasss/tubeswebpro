import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Box, Typography, CardActionArea } from '@mui/material';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import BuildIcon from '@mui/icons-material/Build';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import heroImage from '../assets/hero.png';

const ROLES = [
  { key: 'Admin', label: 'Admin', desc: 'System Management', icon: <AdminPanelSettingsIcon />, path: '/admin/login' },
  { key: 'Mekanik', label: 'Mekanik', desc: 'Repair & Maintenance', icon: <BuildIcon />, path: '/mekanik/login' },
  { key: 'Driver', label: 'Driver', desc: 'Vehicle Operations', icon: <LocalShippingIcon />, path: '/driver/login' },
];

const MARQUEE_ITEMS = [
  'PERANCANGAN',
  'PEMROGRAMAN WEB',
  'SAGARA DAILY CHECKUP',
  'FLEET OPERATIONS',
];

export default function Landing() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    const map = { Admin: '/admin/dashboard', Driver: '/driver/dashboard', Mekanik: '/mekanik/dashboard' };
    if (map[user.role]) navigate(map[user.role], { replace: true });
  }, [user, navigate]);

  return (
    <Box component="main" className="landing-fullscreen" sx={{
      position: 'fixed',
      inset: 0,
      width: '100%',
      height: '100%',
      overflow: 'hidden',
      backgroundColor: '#080D19',
      backgroundImage: `linear-gradient(90deg, rgba(198,46,34,0.12), transparent 24%, transparent 76%, rgba(198,46,34,0.12)), radial-gradient(ellipse at 50% 38%, rgba(46,57,100,0.58) 0%, rgba(10,14,28,0.82) 48%, #080D19 100%)`,
    }}>
      <Box
        aria-hidden="true"
        sx={{
          position: 'absolute', inset: 0, opacity: 0.12,
          backgroundImage: `url(${heroImage})`,
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center',
          backgroundSize: 'min(680px, 58vw)',
        }}
      />

      <Box sx={{ position: 'relative', zIndex: 2, height: '100%', display: 'grid', gridTemplateRows: 'minmax(0, 1fr) 62px' }}>
        <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', px: { xs: 2, md: 15 } }}>
          <Box sx={{
            position: 'absolute', left: { xs: 18, md: 58 }, right: { xs: 18, md: 58 }, top: { xs: 28, md: 42 },
            height: 1, background: 'rgba(255,255,255,0.10)',
          }}>
            <Box sx={{ position: 'absolute', right: 0, top: -3, width: 7, height: 7, background: '#C62E22' }} />
          </Box>

          <Box component="section" aria-label="Pilih role login" sx={{ width: '100%', maxWidth: 760, textAlign: 'center', py: { xs: 9, md: 6 } }}>
            <Box sx={{
              display: 'inline-flex', alignItems: 'center', height: 28, px: 2.25, mb: { xs: 2.5, md: 3.5 },
              border: '1px solid rgba(255,255,255,0.12)', borderRadius: '99px',
              background: 'rgba(255,255,255,0.055)', color: '#F16A5D',
              fontSize: '0.58rem', fontWeight: 800, letterSpacing: '0.28em',
            }}>
              SAGARA DAILY CHECKUP
            </Box>

            <Typography component="h1" sx={{
              fontFamily: '"Arial Black", "Impact", "Inter", sans-serif',
              fontSize: { xs: '2.25rem', sm: '3.7rem', md: '4.7rem', lg: '5.35rem' },
              lineHeight: 0.98, letterSpacing: '-0.04em', fontWeight: 900,
              color: '#FFFFFF', textTransform: 'uppercase',
              textShadow: '0 12px 40px rgba(0,0,0,0.35)',
            }}>
              <Box component="span" className="landing-title-line landing-title-line-1" aria-hidden="true">Perancangan</Box>
              <Box component="span" className="landing-title-line landing-title-line-2" aria-hidden="true">dan</Box>
              <Box component="span" className="landing-title-line landing-title-line-3" aria-hidden="true">Pemrograman</Box>
              <Box component="span" className="landing-title-line landing-title-line-4" aria-hidden="true">
                Web
                <Box component="span" className="landing-title-cursor" />
              </Box>
              <Box component="span" sx={{ position: 'absolute', width: 1, height: 1, p: 0, m: -1, overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: 0 }}>
                Perancangan dan Pemrograman Web
              </Box>
            </Typography>

            <Box sx={{ mt: { xs: 5, md: 7 }, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: { xs: 1, sm: 3 }, maxWidth: 620, mx: 'auto' }}>
              {ROLES.map((role) => (
                <Box key={role.key}>
                  <CardActionArea
                    onClick={() => navigate(role.path)}
                    aria-label={`Login sebagai ${role.label}`}
                    sx={{ borderRadius: '8px', py: 1.4, px: 1, '&:hover': { background: 'rgba(255,255,255,0.035)' } }}
                  >
                    <Box sx={{ width: 48, height: 48, mx: 'auto', mb: 0.75, color: '#AAB4C4', display: 'grid', placeItems: 'center' }}>{role.icon}</Box>
                    <Typography sx={{ color: '#F1F3F5', fontSize: '0.92rem', fontWeight: 800 }}>{role.label}</Typography>
                    <Typography sx={{ color: '#68758A', fontSize: '0.58rem', textTransform: 'uppercase', letterSpacing: '0.08em', mt: 0.25 }}>{role.desc}</Typography>
                  </CardActionArea>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>

        <Box
          className="landing-marquee"
          aria-label="Informasi proyek"
          sx={{
            height: 62,
            width: '100%',
            overflow: 'hidden',
            borderTop: '1px solid rgba(255,255,255,0.10)',
            background: 'rgba(5,8,16,0.92)',
          }}
        >
          <Box className="landing-marquee-track" sx={{ display: 'flex', width: 'max-content', height: '62px', alignItems: 'center' }}>
            {[0, 1].map((copy) => (
              <Box key={copy} aria-hidden={copy === 1 ? 'true' : undefined} sx={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                {MARQUEE_ITEMS.map((item, index) => (
                  <Box key={`${copy}-${item}`} sx={{ display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
                    <Typography component="span" sx={{
                      color: index % 2 ? '#D8DEE8' : '#F16A5D',
                      fontFamily: '"IBM Plex Mono", monospace',
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      letterSpacing: '0.18em',
                      px: 3,
                    }}>
                      {item}
                    </Typography>
                    <Box component="span" sx={{ width: 5, height: 5, background: '#C62E22', transform: 'rotate(45deg)', flexShrink: 0 }} />
                  </Box>
                ))}
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export const HERO_BRANDING = { appName: 'Sagara Fleet', tagline: 'Sistem Pemeriksaan & Manajemen Armada Harian' };
export const CARD_HOVER_TRANSITION = { transform: 'translateY(-2px)', transition: 'all 0.2s ease' };
export const getRedirectPathByRole = (role) => `/${role.toLowerCase()}/dashboard`;
