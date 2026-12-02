# Deploying for free (Oracle Cloud Always Free)

The whole app runs on one server with Docker Compose. That covers the React frontend, the 6 Spring Boot services, Keycloak, Kafka, MongoDB and PostgreSQL.
[Caddy](https://caddyserver.com) serves everything from one HTTPS address and gets the certificate automatically:

| URL | Goes to |
|---|---|
| `https://DOMAIN/` | React app |
| `https://DOMAIN/api/...` | API Gateway |
| `https://DOMAIN/auth/...` | Keycloak (login, registration, admin console at `/auth/admin`) |

Only ports 80 and 443 are open to the internet. Databases, Kafka, Eureka and the services are reachable only inside Docker.

The stack needs about 5 GB of RAM. Oracle Cloud's **Always Free** ARM server gives up to 4 CPUs and 24 GB of RAM at no cost, which is why it's used here.
Any other Linux server with 6 GB or more works the same way, starting from step 3.

## 1. Create the server

1. Sign up at <https://www.oracle.com/cloud/free/>. A card is needed for identity verification, but Always Free resources are never charged.
2. Go to **Compute → Instances → Create instance**.
   - **Image:** Canonical Ubuntu 24.04
   - **Shape:** Ampere → `VM.Standard.A1.Flex`, 4 OCPUs, 24 GB memory (both within the free limit)
   - **SSH keys:** upload your public key, or download the generated private key
   - If you get "Out of capacity", choose another availability domain or try again later.
3. Note the instance's **public IP address**, for example `140.238.10.5`.

## 2. Open ports 80 and 443

Oracle blocks these ports in two places, so open both:

1. **Cloud firewall:** go to Instance → Subnet → Default Security List → **Add Ingress Rules**. Source `0.0.0.0/0`, TCP, destination port `80`. Add a second rule for port `443`.
2. **Server firewall:** SSH in (`ssh ubuntu@<public-ip>`) and run:

   ```bash
   sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
   sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
   sudo netfilter-persistent save
   ```

## 3. Install Docker and get the code

```bash
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER && newgrp docker

git clone https://github.com/shi614/AI-integrated-fitness-microservice.git
cd AI-integrated-fitness-microservice
```

## 4. Configure

```bash
cp .env.example .env
nano .env
```

- **`DOMAIN`**: with no domain, take the public IP, replace the dots with dashes and add `.sslip.io`. For example, `140.238.10.5` becomes `140-238-10-5.sslip.io`. That free hostname resolves to your IP, so HTTPS works without buying a domain. If you own a domain, point an A record at the IP and use it here.
- **`POSTGRES_PASSWORD`, `KEYCLOAK_ADMIN_PASSWORD`**: choose strong passwords. They are saved on the first start, so don't change them afterwards.
- **`GEMINI_KEY`**: your Gemini API key (optional).

## 5. Start everything

```bash
docker compose up -d --build
```

The first build takes about 10–15 minutes because Maven downloads its dependencies. Later builds are faster.
Check the containers with `docker compose ps`. Keycloak takes about a minute to start.

Open `https://DOMAIN`, click **Create an account**, add an activity, and the AI recommendation appears a few seconds later.

## Day-to-day

| Task | Command |
|---|---|
| Deploy new code | `git pull && docker compose up -d --build` |
| Logs of one service | `docker compose logs -f gateway` (or `aiservice`, `keycloak`, `web`, ...) |
| Restart everything | `docker compose restart` |
| Stop (data is kept) | `docker compose down` |
| Stop and **delete all data** | `docker compose down -v` |

## Troubleshooting

- **Browser can't connect:** port 80/443 is still blocked. Recheck both firewalls in step 2.
- **Certificate error:** run `docker compose logs web`. Let's Encrypt must reach the server on port 80 using the `DOMAIN` name.
- **API returns 401 after logging in:** `DOMAIN` must exactly match the address in the browser, because the gateway checks the token issuer `https://DOMAIN/auth/realms/fitness`.
- **Login page says "Invalid redirect uri":** the realm is imported only on the first start. If you changed `DOMAIN` later, update the `oath2-pkce-client` redirect URIs in the Keycloak admin console (`https://DOMAIN/auth/admin`, user `admin`).

## Optional: frontend on Vercel instead

The frontend can also be hosted separately, for example on Vercel's free plan, with only the backend on the server:

1. In Vercel, set the root directory to `fitness-microservice-frontend/fitness-frontend` and add these build env vars:
   - `VITE_API_URL=https://DOMAIN/api`
   - `VITE_KEYCLOAK_URL=https://DOMAIN/auth`
2. On the server, add `CORS_ALLOWED_ORIGINS` to the gateway service with your Vercel URL.
3. In the Keycloak admin console, add the Vercel URL to the `oath2-pkce-client` redirect URIs, web origins and post-logout redirect URIs.

Serving everything from one domain, as described above, is simpler and avoids these extra steps.
