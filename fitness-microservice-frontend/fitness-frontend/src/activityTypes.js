import DirectionsRunIcon from '@mui/icons-material/DirectionsRun';
import DirectionsWalkIcon from '@mui/icons-material/DirectionsWalk';
import DirectionsBikeIcon from '@mui/icons-material/DirectionsBike';
import PoolIcon from '@mui/icons-material/Pool';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import SelfImprovementIcon from '@mui/icons-material/SelfImprovement';
import WhatshotIcon from '@mui/icons-material/Whatshot';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';

// Matches the backend ActivityType enum.
export const ACTIVITY_TYPES = [
  { value: 'RUNNING', label: 'Running', Icon: DirectionsRunIcon },
  { value: 'WALKING', label: 'Walking', Icon: DirectionsWalkIcon },
  { value: 'CYCLING', label: 'Cycling', Icon: DirectionsBikeIcon },
  { value: 'SWIMMING', label: 'Swimming', Icon: PoolIcon },
  { value: 'WEIGHT_TRAINING', label: 'Weight training', Icon: FitnessCenterIcon },
  { value: 'YOGA', label: 'Yoga', Icon: SelfImprovementIcon },
  { value: 'HIIT', label: 'HIIT', Icon: WhatshotIcon },
  { value: 'CARDIO', label: 'Cardio', Icon: MonitorHeartIcon },
  { value: 'STRETCHING', label: 'Stretching', Icon: AccessibilityNewIcon },
  { value: 'OTHER', label: 'Other', Icon: EmojiEventsIcon },
];

export const getActivityType = (value) =>
  ACTIVITY_TYPES.find((type) => type.value === value) ??
  { value, label: value ?? 'Activity', Icon: EmojiEventsIcon };

export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : '';
