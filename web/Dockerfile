# Website des Johannes-Kepler-Gymnasiums – Produktions-Image
# Baut Next.js im „standalone“-Modus: kleines Image ohne Entwicklungswerkzeuge.

FROM node:22.23.5-alpine AS base
RUN apk add --no-cache libc6-compat tzdata
ENV TZ=Europe/Berlin \
    NEXT_TELEMETRY_DISABLED=1

# --- Abhängigkeiten -----------------------------------------------------------
FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
RUN corepack enable pnpm && pnpm install --frozen-lockfile

# --- Build --------------------------------------------------------------------
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG NEXT_PUBLIC_SERVER_URL=https://www.kepler-chemnitz.de
ENV NEXT_PUBLIC_SERVER_URL=$NEXT_PUBLIC_SERVER_URL
RUN corepack enable pnpm && pnpm run build

# --- Laufzeit -----------------------------------------------------------------
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Hochgeladene Bilder & Dateien liegen hier (als Volume einbinden!)
RUN mkdir -p /app/public/media /app/.next/cache && chown -R nextjs:nodejs /app/public/media /app/.next

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/users/me >/dev/null 2>&1 || exit 1

CMD ["node", "server.js"]
