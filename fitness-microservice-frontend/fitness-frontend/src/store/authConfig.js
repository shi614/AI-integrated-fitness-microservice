
export const authConfig = {
  clientId: 'oath2-pkce-client',
  authorizationEndpoint: 'http://localhost:8181/realms/fitness/protocol/openid-connect/auth',
  // Same-origin path, proxied to Keycloak by the Vite dev server (see vite.config.js)
  tokenEndpoint: '/realms/fitness/protocol/openid-connect/token',
  // Ends the Keycloak session too, so "Log in" afterwards asks for credentials again
  logoutEndpoint: 'http://localhost:8181/realms/fitness/protocol/openid-connect/logout',
  logoutRedirect: 'http://localhost:5173',
  redirectUri: 'http://localhost:5173',
  scope: 'openid profile email offline_access',
  // Show our own landing page (with "Log in" / "Create an account") instead of
  // redirecting straight to Keycloak.
  autoLogin: false,
  onRefreshTokenExpire: (event) => event.logIn(),
}