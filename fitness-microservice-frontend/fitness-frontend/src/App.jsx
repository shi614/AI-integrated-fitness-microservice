import { useContext, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthContext } from 'react-oauth2-code-pkce';
import { useDispatch } from 'react-redux';
import { Box, CircularProgress } from '@mui/material';

import { logout, setCredentials } from './store/authSlice';
import { setAccessToken } from './services/api';
import Header from './components/Header';
import LoginPage from './components/LoginPage';
import ActivitiesPage from './components/ActivitiesPage';
import ActivityDetail from './components/ActivityDetail';

function App() {
  const { token, tokenData, logIn, logOut, loginInProgress, error } = useContext(AuthContext);
  const dispatch = useDispatch();

  // Set during render (not in an effect) so that the first requests made by child
  // components already carry the current token.
  setAccessToken(token || null);

  useEffect(() => {
    if (token) {
      dispatch(setCredentials({ token, user: tokenData }));
    }
  }, [token, tokenData, dispatch]);

  const handleLogout = () => {
    dispatch(logout());
    setAccessToken(null);
    logOut();
  };

  if (!token) {
    if (loginInProgress) {
      return (
        <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
          <CircularProgress aria-label="Signing you in" />
        </Box>
      );
    }
    return (
      <LoginPage
        // e.g. the login was interrupted by a page reload; clicking Log in again recovers
        error={error}
        onLogIn={() => logIn()}
        // prompt=create opens Keycloak's registration form directly
        onSignUp={() => logIn(undefined, { prompt: 'create' })}
      />
    );
  }

  return (
    <BrowserRouter>
      <Header user={tokenData} onLogout={handleLogout} />
      <Box
        component="main"
        sx={{ maxWidth: 1200, mx: 'auto', px: { xs: 2, md: 4 }, py: { xs: 3, md: 5 } }}
      >
        <Routes>
          <Route path="/activities" element={<ActivitiesPage user={tokenData} />} />
          <Route path="/activities/:id" element={<ActivityDetail />} />
          <Route path="*" element={<Navigate to="/activities" replace />} />
        </Routes>
      </Box>
    </BrowserRouter>
  );
}

export default App
