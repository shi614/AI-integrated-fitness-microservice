import { useEffect, useState } from 'react';
import {
  Alert, Box, Button, Card, CardContent, Chip, CircularProgress, Stack, Typography,
} from '@mui/material';
import { Link as RouterLink, useParams } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import InsightsIcon from '@mui/icons-material/Insights';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import EventNoteIcon from '@mui/icons-material/EventNote';
import HealthAndSafetyIcon from '@mui/icons-material/HealthAndSafety';
import TimerIcon from '@mui/icons-material/Timer';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import { getActivity, getActivityRecommendation } from '../services/api';
import { formatDate, getActivityType } from '../activityTypes';
import { colors } from '../theme';

// The AI recommendation is generated asynchronously (Kafka -> Gemini), so it may not
// exist yet when this page opens. Poll for it for a while before giving up.
const POLL_INTERVAL_MS = 5000;
const MAX_POLLS = 12; // ~1 minute

const Section = ({ Icon, title, bg, accent, children }) => (
  <Box sx={{ p: 2.5, borderRadius: '12px', bgcolor: bg, borderLeft: `4px solid ${accent}` }}>
    <Stack direction="row" spacing={1} sx={{ mb: 1, alignItems: 'center' }}>
      <Icon fontSize="small" />
      <Typography variant="h6" component="h3" sx={{ fontSize: 17 }}>
        {title}
      </Typography>
    </Stack>
    {children}
  </Box>
);

const BulletList = ({ items, emptyText }) =>
  items?.length > 0 ? (
    <Box component="ul" sx={{ m: 0, pl: 2.5, '& li': { mb: 0.75 } }}>
      {items.map((item, index) => (
        <li key={index}>
          <Typography>{item}</Typography>
        </li>
      ))}
    </Box>
  ) : (
    <Typography color="text.secondary">{emptyText}</Typography>
  );

const ActivityDetail = () => {
  const { id } = useParams();
  const [activity, setActivity] = useState(null);
  const [activityError, setActivityError] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  // 'loading' | 'pending' (still being generated) | 'ready' | 'timeout' | 'error'
  const [recStatus, setRecStatus] = useState('loading');

  useEffect(() => {
    let cancelled = false;

    getActivity(id)
      .then((response) => {
        if (!cancelled) setActivity(response.data);
      })
      .catch((error) => {
        console.error('Error fetching activity:', error);
        if (!cancelled) {
          setActivityError(
            error.response?.status === 404 ? 'Workout not found.' : 'Could not load this workout.'
          );
        }
      });

    return () => { cancelled = true; };
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    let timer;
    let attempts = 0;

    const fetchRecommendation = async () => {
      attempts += 1;
      try {
        const response = await getActivityRecommendation(id);
        if (cancelled) return;
        setRecommendation(response.data);
        setRecStatus('ready');
      } catch (error) {
        if (cancelled) return;
        if (error.response?.status === 404) {
          if (attempts < MAX_POLLS) {
            setRecStatus('pending');
            timer = setTimeout(fetchRecommendation, POLL_INTERVAL_MS);
          } else {
            setRecStatus('timeout');
          }
        } else {
          console.error('Error fetching recommendation:', error);
          setRecStatus('error');
        }
      }
    };

    fetchRecommendation();

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [id]);

  const backButton = (
    <Button component={RouterLink} to="/activities" startIcon={<ArrowBackIcon />} color="inherit" sx={{ mb: 3, ml: -1 }}>
      Back to workouts
    </Button>
  );

  if (activityError) {
    return (
      <>
        {backButton}
        <Alert severity="error">{activityError}</Alert>
      </>
    );
  }

  if (!activity) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', py: 10 }}>
        <CircularProgress aria-label="Loading workout" />
      </Box>
    );
  }

  const { label, Icon } = getActivityType(activity.type);

  return (
    <Box sx={{ maxWidth: 860, mx: 'auto' }}>
      {backButton}

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2.5, flexWrap: 'wrap' }}>
          <Box
            sx={{
              width: 64, height: 64, borderRadius: '18px', bgcolor: colors.blush,
              display: 'grid', placeItems: 'center', flexShrink: 0,
            }}
          >
            <Icon fontSize="large" />
          </Box>
          <Box sx={{ flex: 1, minWidth: 180 }}>
            <Typography variant="h4" component="h1">{label}</Typography>
            <Typography color="text.secondary">{formatDate(activity.createdAt)}</Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Chip icon={<TimerIcon />} label={`${activity.duration} min`} sx={{ bgcolor: colors.sageLight }} />
            <Chip icon={<LocalFireDepartmentIcon />} label={`${activity.caloriesBurned} kcal`} sx={{ bgcolor: colors.roseLight }} />
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent sx={{ p: 3 }}>
          <Stack direction="row" spacing={1.25} sx={{ mb: 3, alignItems: 'center' }}>
            <Box
              sx={{
                width: 40, height: 40, borderRadius: '50%', bgcolor: colors.rose,
                display: 'grid', placeItems: 'center',
              }}
            >
              <AutoAwesomeIcon fontSize="small" />
            </Box>
            <Typography variant="h5" component="h2">AI coach analysis</Typography>
          </Stack>

          {(recStatus === 'loading' || recStatus === 'pending') && (
            <Box
              role="status"
              sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 3, borderRadius: '12px', bgcolor: colors.cream }}
            >
              <CircularProgress size={24} />
              <Typography>
                {recStatus === 'pending'
                  ? 'Your AI coach is analysing this workout…'
                  : 'Loading analysis…'}
              </Typography>
            </Box>
          )}

          {recStatus === 'timeout' && (
            <Alert severity="info">
              The analysis is taking longer than expected. Please check back in a minute.
            </Alert>
          )}

          {recStatus === 'error' && (
            <Alert severity="error">Could not load the analysis.</Alert>
          )}

          {recStatus === 'ready' && recommendation && (
            <Stack spacing={2}>
              <Section Icon={InsightsIcon} title="Analysis" bg={colors.cream} accent={colors.rose}>
                <Typography sx={{ whiteSpace: 'pre-line' }}>
                  {recommendation.recommendation || 'No analysis available.'}
                </Typography>
              </Section>
              <Section Icon={TrendingUpIcon} title="What to improve" bg={colors.sageLight} accent={colors.sage}>
                <BulletList items={recommendation.improvements} emptyText="No improvements suggested." />
              </Section>
              <Section Icon={EventNoteIcon} title="Your next workout" bg={colors.blush} accent={colors.rose}>
                <BulletList items={recommendation.suggestions} emptyText="No suggestion available." />
              </Section>
              <Section Icon={HealthAndSafetyIcon} title="Safety tips" bg={colors.roseLight} accent={colors.roseDark}>
                <BulletList items={recommendation.safety} emptyText="No safety tips available." />
              </Section>
            </Stack>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default ActivityDetail;
