# syntax=docker/dockerfile:1.7

FROM node:22.14.0-bookworm-slim AS deps
WORKDIR /app

COPY package.json package-lock.json ./
COPY api/package.json ./api/
COPY database/package.json ./database/
COPY web/package.json ./web/
COPY worker/package.json ./worker/
COPY templates/package.json ./templates/
COPY shared/package.json ./shared/

RUN --mount=type=cache,target=/root/.npm \
    npm ci --include=dev

FROM deps AS builder
WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1
ARG NEXT_PUBLIC_API_URL=/api
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}

COPY tsconfig.base.json ./
COPY shared ./shared
COPY templates ./templates
COPY web ./web

RUN npm run build -w @videoai/shared --if-present \
    && npm run build -w @videoai/templates --if-present \
    && npm run build -w web \
    && npm prune --omit=dev

FROM node:22.14.0-bookworm-slim AS runtime
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

COPY --from=builder --chown=node:node --chmod=555 /app/node_modules ./node_modules
COPY --from=builder --chown=node:node --chmod=555 /app/package.json ./package.json
COPY --from=builder --chown=node:node --chmod=555 /app/shared ./shared
COPY --from=builder --chown=node:node --chmod=555 /app/templates ./templates
COPY --from=builder --chown=node:node --chmod=555 /app/web/package.json ./web/package.json
COPY --from=builder --chown=node:node --chmod=555 /app/web/.next ./web/.next

RUN mkdir -p /app/web/.next/cache \
    && chown -R node:node /app/web/.next/cache \
    && chmod 755 /app/web/.next/cache

USER node
EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000').then((r) => { if (!r.ok) process.exit(1); }).catch(() => process.exit(1))"]

CMD ["./node_modules/.bin/next", "start", "web", "-p", "3000", "-H", "0.0.0.0"]