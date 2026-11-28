import { useState } from 'react';
import {
  Alert, Box, Button, Card, CardContent, InputAdornment, ListItemIcon, MenuItem, Stack,
  TextField, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { addActivity } from '../services/api';
import { ACTIVITY_TYPES } from '../activityTypes';

const EMPTY = { type: 'RUNNING', duration: '', caloriesBurned: '' };

const isPositiveInt = (value) => /^\d+$/.test(String(value)) && Number(value) > 0;

const ActivityForm = ({ onActivityAdded }) => {
  const [activity, setActivity] = useState(EMPTY);
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null); // { severity, message }

  const durationError = touched && !isPositiveInt(activity.duration);
  const caloriesError = touched && !isPositiveInt(activity.caloriesBurned);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched(true);
    setResult(null);
    if (!isPositiveInt(activity.duration) || !isPositiveInt(activity.caloriesBurned)) return;

    setSubmitting(true);
    try {
      const response = await addActivity({
        type: activity.type,
        duration: Number(activity.duration),
        caloriesBurned: Number(activity.caloriesBurned),
        additionalMetrics: {},
      });
      onActivityAdded(response.data);
      setActivity(EMPTY);
      setTouched(false);
      setResult({ severity: 'success', message: 'Workout saved! Your AI analysis is on its way.' });
    } catch (error) {
      console.error('Error adding activity:', error);
      setResult({ severity: 'error', message: 'Could not save the workout. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const update = (field) => (e) => setActivity({ ...activity, [field]: e.target.value });

  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h6" component="h2" sx={{ mb: 0.5 }}>
          Log a workout
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3, fontSize: 14 }}>
          Add your session to get an AI analysis.
        </Typography>

        <Box component="form" noValidate onSubmit={handleSubmit}>
          <Stack spacing={2.5}>
            <TextField select label="Activity type" value={activity.type} onChange={update('type')} fullWidth>
              {ACTIVITY_TYPES.map(({ value, label, Icon }) => (
                <MenuItem key={value} value={value}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      <Icon fontSize="small" />
                    </ListItemIcon>
                    {label}
                  </Box>
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Duration"
              type="number"
              value={activity.duration}
              onChange={update('duration')}
              error={durationError}
              helperText={durationError ? 'Enter a whole number of minutes greater than 0' : ' '}
              fullWidth
              slotProps={{
                htmlInput: { min: 1, step: 1 },
                input: { endAdornment: <InputAdornment position="end">min</InputAdornment> },
              }}
            />

            <TextField
              label="Calories burned"
              type="number"
              value={activity.caloriesBurned}
              onChange={update('caloriesBurned')}
              error={caloriesError}
              helperText={caloriesError ? 'Enter a whole number greater than 0' : ' '}
              fullWidth
              slotProps={{
                htmlInput: { min: 1, step: 1 },
                input: { endAdornment: <InputAdornment position="end">kcal</InputAdornment> },
              }}
            />

            {result && <Alert severity={result.severity}>{result.message}</Alert>}

            <Button
              type="submit"
              variant="contained"
              size="large"
              startIcon={<AddIcon />}
              disabled={submitting}
              fullWidth
            >
              {submitting ? 'Saving…' : 'Add workout'}
            </Button>
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ActivityForm;
