import { useEffect, useState } from 'react';
import { Box, Card, CardContent, CircularProgress, Divider, Typography } from '@mui/material';
import { getActivity, getActivityRecommendation } from '../services/api';
import { useParams } from 'react-router';

// The AI recommendation is generated asynchronously (Kafka -> Gemini), so it may not
// exist yet when this page opens. Poll for it for a while before giving up.
const POLL_INTERVAL_MS = 5000;
const MAX_POLLS = 12; // ~1 minute

const Section = ({ title, items, emptyText }) => (
  <>
    <Typography variant="h6">{title}</Typography>
    {items?.length > 0 ? (
      items.map((item, index) => <Typography key={index}>• {item}</Typography>)
    ) : (
      <Typography>{emptyText}</Typography>
    )}
  </>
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
            error.response?.status === 404 ? 'Activity not found.' : 'Could not load this activity.'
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

  if (activityError) {
    return <Typography color="error">{activityError}</Typography>;
  }

  if (!activity) {
    return <Typography>Loading...</Typography>;
  }

  return (
    <Box sx={{ p: 2, border: '1px dashed grey', maxWidth: 800 }}>
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h5" gutterBottom>
            Activity Detail
          </Typography>
          <Typography>Type: {activity.type}</Typography>
          <Typography>Duration: {activity.duration} minutes</Typography>
          <Typography>Calories Burned: {activity.caloriesBurned}</Typography>
          {activity.createdAt && (
            <Typography>Date: {new Date(activity.createdAt).toLocaleString()}</Typography>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h5" gutterBottom>
            AI Recommendations
          </Typography>

          {(recStatus === 'loading' || recStatus === 'pending') && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CircularProgress size={20} />
              <Typography>
                {recStatus === 'pending'
                  ? 'Your AI recommendation is being generated...'
                  : 'Loading recommendation...'}
              </Typography>
            </Box>
          )}

          {recStatus === 'timeout' && (
            <Typography>
              The recommendation is taking longer than expected. Please check back later.
            </Typography>
          )}

          {recStatus === 'error' && (
            <Typography color="error">Could not load the recommendation.</Typography>
          )}

          {recStatus === 'ready' && recommendation && (
            <>
              <Typography variant="h6">Analysis</Typography>
              <Typography sx={{ mb: 2, whiteSpace: 'pre-line' }}>
                {recommendation.recommendation || 'No recommendation available'}
              </Typography>

              <Divider sx={{ my: 2 }} />
              <Section
                title="Improvements"
                items={recommendation.improvements}
                emptyText="No improvements available"
              />

              <Divider sx={{ my: 2 }} />
              <Section
                title="Next Workout"
                items={recommendation.suggestions}
                emptyText="No suggestions available"
              />

              <Divider sx={{ my: 2 }} />
              <Section
                title="Safety Guidelines"
                items={recommendation.safety}
                emptyText="No safety guidelines available"
              />
            </>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default ActivityDetail;
