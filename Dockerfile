# syntax=docker/dockerfile:1

# ---------- 1. Dependencies ----------
FROM node:22-alpine AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json ./
RUN npm ci

# ---------- 2. Build ----------
FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# Build Next.js (tidak butuh koneksi database)
RUN npm run build
# Bundle skrip migrasi + seed jadi satu file, supaya runtime tidak butuh tsx/drizzle-kit
RUN npx esbuild scripts/prestart.ts --bundle --platform=node --format=esm \
      --target=node22 --outfile=dist/prestart.mjs \
      --banner:js="import { createRequire } from 'module'; const require = createRequire(import.meta.url);"

# ---------- 3. Runtime ----------
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup -S nodejs -g 1001 && adduser -S nextjs -u 1001 -G nodejs

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/drizzle ./drizzle
COPY --from=builder --chown=nextjs:nodejs /app/dist/prestart.mjs ./prestart.mjs

USER nextjs
EXPOSE 3000

# Migrasi + data awal dulu, baru jalankan server. Kalau migrasi gagal, container berhenti.
CMD ["sh", "-c", "node prestart.mjs && exec node server.js"]
