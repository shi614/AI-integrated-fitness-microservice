# Builds the React app and serves it with Caddy, which also proxies /api and /auth
# (see deploy/Caddyfile).
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM caddy:2-alpine
COPY --from=build /app/dist /srv
