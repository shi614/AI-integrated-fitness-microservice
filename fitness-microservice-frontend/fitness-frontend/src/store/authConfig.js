// Where Keycloak and the app live.
// - `npm run dev`: Keycloak on localhost:8181, app on localhost:5173 (unchanged local setup).
// - Production build: by default Keycloak is served from the same domain under /auth
//   (see deploy/Caddyfile). Set VITE_KEYCLOAK_URL at build time to point elsewhere.
const appUrl = window.location.origin
const keycloakUrl = import.meta.env.VITE_KEYCLOAK_URL
  ?? (import.meta.env.DEV ? 'http://localhost:8181' : `${appUrl}/auth`)
const realmUrl = `${keycloakUrl}/realms/fitness/protocol/openid-connect`

export const authConfig = {
  clientId: 'oath2-pkce-client',
  authorizationEndpoint: `${realmUrl}/auth`,
  // In dev this is a same-origin path, proxied to Keycloak by the Vite dev server
  // (see vite.config.js). In production Keycloak is already same-origin.
  tokenEndpoint: import.meta.env.DEV
    ? '/realms/fitness/protocol/openid-connect/token'
    : `${realmUrl}/token`,
  // Ends the Keycloak session too, so "Log in" afterwards asks for credentials again
  logoutEndpoint: `${realmUrl}/logout`,
  logoutRedirect: appUrl,
  redirectUri: appUrl,
  scope: 'openid profile email offline_access',
  // Show our own landing page (with "Log in" / "Create an account") instead of
  // redirecting straight to Keycloak.
  autoLogin: false,
  onRefreshTokenExpire: (event) => event.logIn(),
}
