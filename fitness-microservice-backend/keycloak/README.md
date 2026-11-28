# Keycloak realm

`fitness-realm.json` is the `fitness` realm used by the app. It contains
the realm settings (self-registration on, login with email) and the
`oath2-pkce-client` public client (PKCE S256, redirect `http://localhost:5173`).

It contains **no users, passwords or signing keys**. Keycloak generates new keys
on import, and every developer creates their own accounts using the "Register"
link on the login page.

## Import

**New container** (imports the realm on startup):

```bash
docker run -d --name keycloak -p 8181:8080 \
  -e KC_BOOTSTRAP_ADMIN_USERNAME=admin \
  -e KC_BOOTSTRAP_ADMIN_PASSWORD=<choose-a-password> \
  -v "$(pwd)/keycloak:/opt/keycloak/data/import" \
  quay.io/keycloak/keycloak:26.6.2 start-dev --import-realm
```

Run this from the `fitness-microservice-backend` folder.

**Existing Keycloak:** open the admin console at http://localhost:8181,
go to *Manage realms → Create realm*, and upload `fitness-realm.json`.

## Where it is used

- Frontend: `fitness-frontend/src/store/authConfig.js` (realm `fitness`)
- Gateway: `configserver/src/main/resources/config/gateway-service.yml` (`issuer-uri` / `jwk-set-uri`)
