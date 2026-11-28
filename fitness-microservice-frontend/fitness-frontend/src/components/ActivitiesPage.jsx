import { useEffect, useMemo, useState } from 'react';
import { Box, Card, Grid, Typography } from '@mui/material';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import TimerIcon from '@mui/icons-material/Timer';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import { getActivities } from '../services/api';
import { colors } from '../theme';
import ActivityForm from './ActivityForm';
import ActivityList from './ActivityList';

const StatCard = ({ Icon, label, value, iconBg }) => (
  <Card sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 2, height: '100%' }}>
    <Box
      sx={{
        width: 48,
        height: 48,
        borderRadius: '12px',
        bgcolor: iconBg,
        display: 'grid',
        placeItems: 'center',
        flexShrink: 0,
      }}
    >
      <Icon />
    </Box>
    <Box>
      <Typography sx={{ fontSize: 28, fontWeight: 800, lineHeight: 1.1 }}>
        {value.toLocaleString()}
      </Typography>
      <Typography color="text.secondary" sx={{ fontSize: 14 }}>
        {label}
      </Typography>
    </Box>
  </Card>
);

const ActivitiesPage = ({ user }) => {
  const [activities, setActivities] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'

  useEffect(() => {
    let cancelled = false;
    getActivities()
      .then((response) => {
        if (cancelled) return;
        setActivities(response.data);
        setStatus('ready');
      })
      .catch((error) => {
        console.error('Error fetching activities:', error);
        if (!cancelled) setStatus('error');
      });
    return () => { cancelled = true; };
  }, []);

  const sorted = useMemo(
    () => [...activities].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [activities]
  );

  const totals = useMemo(
    () =>
      activities.reduce(
        (sum, a) => ({
          minutes: sum.minutes + (a.duration || 0),
          calories: sum.calories + (a.caloriesBurned || 0),
        }),
        { minutes: 0, calories: 0 }
      ),
    [activities]
  );

  const name = user?.given_name || user?.preferred_username;

  return (
    <>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1">
          {name ? `Welcome back, ${name}` : 'Your activities'}
        </Typography>
        <Typography color="text.secondary">
          Log a workout and get personalised feedback from your AI coach.
        </Typography>
      </Box>

      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <StatCard Icon={EmojiEventsIcon} label="Workouts logged" value={activities.length} iconBg={colors.blush} />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <StatCard Icon={TimerIcon} label="Minutes active" value={totals.minutes} iconBg={colors.sageLight} />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <StatCard Icon={LocalFireDepartmentIcon} label="Calories burned" value={totals.calories} iconBg={colors.rose} />
        </Grid>
      </Grid>

      <Grid container spacing={4} sx={{ alignItems: 'flex-start' }}>
        <Grid size={{ xs: 12, md: 5, lg: 4 }}>
          <ActivityForm onActivityAdded={(activity) => setActivities((prev) => [activity, ...prev])} />
        </Grid>
        <Grid size={{ xs: 12, md: 7, lg: 8 }}>
          <ActivityList activities={sorted} status={status} />
        </Grid>
      </Grid>
    </>
  );
};

export default ActivitiesPage;
