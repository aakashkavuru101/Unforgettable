# Unforgettable — Infrastructure Documentation
> Version: v1.0
> Date: 2026-03-22

---

## Principle
All backend infrastructure runs in Docker. Sandboxed. Nothing runs loose on the host machine. One command to start everything.

---

## Docker Compose Services

```yaml
# docker-compose.yml (production)
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: unforgettable
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./docker/init.sql:/docker-entrypoint-initdb.d/init.sql
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_USER}"]
      interval: 10s
      timeout: 5s
      retries: 5

  web:
    build:
      context: .
      dockerfile: docker/Dockerfile.web
    environment:
      DATABASE_URL: postgresql://${DB_USER}:${DB_PASSWORD}@postgres:5432/unforgettable
      NEXTAUTH_SECRET: ${NEXTAUTH_SECRET}
      NEXTAUTH_URL: ${NEXTAUTH_URL}
      GOOGLE_CLIENT_ID: ${GOOGLE_CLIENT_ID}
      GOOGLE_CLIENT_SECRET: ${GOOGLE_CLIENT_SECRET}
    ports:
      - "3000:3000"
    depends_on:
      postgres:
        condition: service_healthy

  ocr-worker:
    build:
      context: .
      dockerfile: docker/Dockerfile.worker
    environment:
      DATABASE_URL: postgresql://${DB_USER}:${DB_PASSWORD}@postgres:5432/unforgettable
    depends_on:
      postgres:
        condition: service_healthy

volumes:
  postgres_data:
```

```yaml
# docker-compose.dev.yml (development overrides)
version: '3.8'

services:
  web:
    volumes:
      - ./apps/web:/app/apps/web
      - /app/node_modules
    command: pnpm --filter web dev
    environment:
      NODE_ENV: development

  ocr-worker:
    volumes:
      - ./services/ocr-worker:/app/services/ocr-worker
    command: pnpm --filter ocr-worker dev
```

---

## Dockerfiles

```dockerfile
# docker/Dockerfile.web
FROM node:20-alpine AS base
RUN npm install -g pnpm

FROM base AS deps
WORKDIR /app
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/web/package.json ./apps/web/
COPY packages/shared/package.json ./packages/shared/
COPY packages/search/package.json ./packages/search/
RUN pnpm install --frozen-lockfile

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm --filter web build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV production
COPY --from=builder /app/apps/web/.next ./apps/web/.next
COPY --from=builder /app/node_modules ./node_modules
EXPOSE 3000
CMD ["pnpm", "--filter", "web", "start"]
```

---

## Environment Variables

```bash
# .env.example — copy to .env and fill in values
# Never commit .env to git

# Database
DB_USER=unforgettable
DB_PASSWORD=your_secure_password_here
DATABASE_URL=postgresql://unforgettable:your_secure_password_here@localhost:5432/unforgettable

# Auth
NEXTAUTH_SECRET=generate_with_openssl_rand_base64_32
NEXTAUTH_URL=http://localhost:3000

# OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

---

## Commands

```bash
# Start everything (production mode)
docker-compose up -d

# Start in development mode (with hot reload)
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up

# View logs
docker-compose logs -f web
docker-compose logs -f ocr-worker

# Stop everything
docker-compose down

# Stop and remove data (full reset)
docker-compose down -v

# Run database migrations
docker-compose exec web pnpm --filter web db:migrate

# Access PostgreSQL directly
docker-compose exec postgres psql -U unforgettable unforgettable
```

---

## What Runs Where

| Component | Runs in Docker | Host only |
|-----------|:---:|:---:|
| PostgreSQL | ✅ | |
| Next.js web app | ✅ | |
| OCR worker | ✅ | |
| Browser extension (loading) | | ✅ |
| iOS app (Xcode build) | | ✅ (macOS required) |
| Android app (Android Studio) | | ✅ |

**Note:** iOS development cannot be containerised. Xcode requires macOS. The iOS app connects to the Dockerised backend via `localhost:3000` during development.

---

## Networking

- All Docker services communicate on an internal Docker network
- Only ports 3000 (web) and 5432 (postgres, dev only) are exposed to host
- OCR worker connects to PostgreSQL internally — no external port needed
- Mobile apps connect to backend via: `http://localhost:3000` (dev) / HTTPS URL (production)
- Browser extension connects to backend via same URL

---

## Data Persistence

- PostgreSQL data persists in `postgres_data` Docker volume
- Volume survives container restarts
- `docker-compose down -v` deletes volume (full reset — use carefully)
- Regular backups: `docker-compose exec postgres pg_dump -U unforgettable unforgettable > backup.sql`

---

## Production Considerations (post-v1)

These are not v1 concerns but noted for awareness:
- Deploy to a VPS (Hetzner, DigitalOcean, Fly.io)
- PostgreSQL managed service (Supabase, Neon, or self-hosted)
- HTTPS via Let's Encrypt / Caddy reverse proxy
- Environment secrets via cloud secret manager
- Daily automated backups
