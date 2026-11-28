import { AppBar, Box, Button, Toolbar, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import LogoutIcon from '@mui/icons-material/Logout';
import { colors } from '../theme';

const Header = ({ user, onLogout }) => {
  const name = user?.given_name || user?.preferred_username;

  return (
    <AppBar position="sticky">
      <Toolbar
        sx={{ maxWidth: 1200, width: '100%', mx: 'auto', px: { xs: 2, md: 4 }, gap: 2 }}
      >
        <Box
          component={RouterLink}
          to="/activities"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            color: 'inherit',
            textDecoration: 'none',
            flexGrow: 1,
          }}
        >
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              bgcolor: colors.cream,
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <FitnessCenterIcon fontSize="small" />
          </Box>
          <Typography variant="h6" component="span">
            FitTrack AI
          </Typography>
        </Box>

        {name && (
          <Typography sx={{ display: { xs: 'none', sm: 'block' }, fontWeight: 600 }}>
            Hi, {name}
          </Typography>
        )}
        <Button variant="outlined" color="inherit" startIcon={<LogoutIcon />} onClick={onLogout}>
          Log out
        </Button>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
