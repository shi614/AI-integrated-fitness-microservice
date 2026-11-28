import { Alert, Box, Button, Chip, Stack, Typography } from '@mui/material';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import DirectionsRunIcon from '@mui/icons-material/DirectionsRun';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import HealthAndSafetyIcon from '@mui/icons-material/HealthAndSafety';
import { colors } from '../theme';

const FEATURES = [
  {
    Icon: DirectionsRunIcon,
    title: 'Track every workout',
    text: 'Log runs, rides, yoga, HIIT and more, with duration and calories.',
    bg: colors.rose,
  },
  {
    Icon: AutoAwesomeIcon,
    title: 'AI coaching after each session',
    text: 'Get an analysis of your workout and what to improve next time.',
    bg: colors.blush,
  },
  {
    Icon: HealthAndSafetyIcon,
    title: 'Train safely',
    text: 'Personalised safety tips and a suggested next workout.',
    bg: colors.sageLight,
  },
];

const LoginPage = ({ error, onLogIn, onSignUp }) => (
  <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
    {/* Palette stripe */}
    <Box sx={{ display: 'flex', height: 8 }} aria-hidden>
      {[colors.rose, colors.blush, colors.cream, colors.sage].map((c) => (
        <Box key={c} sx={{ flex: 1, bgcolor: c }} />
      ))}
    </Box>

    <Box
      sx={{
        flex: 1,
        maxWidth: 1200,
        width: '100%',
        mx: 'auto',
        px: { xs: 3, md: 6 },
        py: { xs: 6, md: 10 },
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '1.1fr 1fr' },
        gap: { xs: 6, md: 8 },
        alignItems: 'center',
      }}
    >
      <Box>
        <Stack direction="row" spacing={1.25} sx={{ mb: 4, alignItems: 'center' }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              bgcolor: colors.rose,
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <FitnessCenterIcon />
          </Box>
          <Typography variant="h6" component="span">
            FitTrack AI
          </Typography>
        </Stack>

        <Chip
          icon={<AutoAwesomeIcon />}
          label="AI-powered fitness tracking"
          sx={{ bgcolor: colors.blush, mb: 2 }}
        />
        <Typography variant="h3" component="h1" sx={{ mb: 2, fontSize: { xs: 36, md: 52 } }}>
          Train smarter with a personal{' '}
          <Box component="span" sx={{ color: colors.sageDark }}>
            AI coach
          </Box>
        </Typography>
        <Typography color="text.secondary" sx={{ fontSize: 18, mb: 4, maxWidth: 520 }}>
          Log your workouts and get instant, personalised feedback on your performance,
          what to work on, and what to do next.
        </Typography>

        {error && (
          <Alert severity="warning" sx={{ mb: 3, maxWidth: 520 }}>
            Your last login didn&apos;t finish. Please click <strong>Log in</strong> to try again.
          </Alert>
        )}

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <Button variant="contained" size="large" onClick={onLogIn}>
            Log in
          </Button>
          <Button variant="outlined" color="inherit" size="large" onClick={onSignUp}>
            Create an account
          </Button>
        </Stack>
      </Box>

      <Stack spacing={2}>
        {FEATURES.map(({ Icon, title, text, bg }) => (
          <Box
            key={title}
            sx={{
              display: 'flex',
              gap: 2,
              alignItems: 'flex-start',
              p: 3,
              borderRadius: '18px',
              bgcolor: 'background.paper',
              border: `1px solid ${colors.border}`,
            }}
          >
            <Box
              sx={{
                flexShrink: 0,
                width: 48,
                height: 48,
                borderRadius: '12px',
                bgcolor: bg,
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <Icon />
            </Box>
            <Box>
              <Typography variant="h6" component="h2" sx={{ fontSize: 17 }}>
                {title}
              </Typography>
              <Typography color="text.secondary">{text}</Typography>
            </Box>
          </Box>
        ))}
      </Stack>
    </Box>
  </Box>
);

export default LoginPage;
