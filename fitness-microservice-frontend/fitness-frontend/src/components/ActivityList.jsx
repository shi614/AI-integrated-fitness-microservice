import {
  Alert, Box, Card, CardActionArea, Chip, CircularProgress, Stack, Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import TimerIcon from '@mui/icons-material/Timer';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import DirectionsRunIcon from '@mui/icons-material/DirectionsRun';
import { formatDate, getActivityType } from '../activityTypes';
import { colors } from '../theme';

const ActivityList = ({ activities, status }) => {
  const navigate = useNavigate();

  return (
    <Box>
      <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
        Recent workouts
      </Typography>

      {status === 'loading' && (
        <Box sx={{ display: 'grid', placeItems: 'center', py: 8 }}>
          <CircularProgress aria-label="Loading workouts" />
        </Box>
      )}

      {status === 'error' && (
        <Alert severity="error">Could not load your workouts. Please refresh the page.</Alert>
      )}

      {status === 'ready' && activities.length === 0 && (
        <Card sx={{ p: 5, textAlign: 'center', borderStyle: 'dashed' }}>
          <Box
            sx={{
              width: 56, height: 56, borderRadius: '50%', bgcolor: colors.blush,
              display: 'grid', placeItems: 'center', mx: 'auto', mb: 2,
            }}
          >
            <DirectionsRunIcon />
          </Box>
          <Typography variant="h6" component="p">No workouts yet</Typography>
          <Typography color="text.secondary">
            Log your first workout to get your AI analysis.
          </Typography>
        </Card>
      )}

      {status === 'ready' && activities.length > 0 && (
        <Stack spacing={1.5}>
          {activities.map((activity) => {
            const { label, Icon } = getActivityType(activity.type);
            return (
              <Card key={activity.id}>
                <CardActionArea
                  onClick={() => navigate(`/activities/${activity.id}`)}
                  sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, justifyContent: 'flex-start' }}
                >
                  <Box
                    sx={{
                      width: 52, height: 52, borderRadius: '12px', bgcolor: colors.blush,
                      display: 'grid', placeItems: 'center', flexShrink: 0,
                    }}
                  >
                    <Icon />
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 700 }}>{label}</Typography>
                    <Typography color="text.secondary" sx={{ fontSize: 14 }}>
                      {formatDate(activity.createdAt)}
                    </Typography>
                  </Box>
                  <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', justifyContent: 'flex-end', rowGap: 1 }}>
                    <Chip
                      size="small"
                      icon={<TimerIcon />}
                      label={`${activity.duration ?? '–'} min`}
                      sx={{ bgcolor: colors.sageLight }}
                    />
                    <Chip
                      size="small"
                      icon={<LocalFireDepartmentIcon />}
                      label={`${activity.caloriesBurned ?? '–'} kcal`}
                      sx={{ bgcolor: colors.roseLight }}
                    />
                  </Stack>
                </CardActionArea>
              </Card>
            );
          })}
        </Stack>
      )}
    </Box>
  );
};

export default ActivityList;
