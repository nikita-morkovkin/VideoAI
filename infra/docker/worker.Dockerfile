# syntax=docker/dockerfile:1.7

FROM node:22.14.0-bookworm-slim AS deps
WORKDIR /app

COPY package.json package-lock.json ./
COPY api/package.json ./api/
COPY web/package.json ./web/
COPY worker/package.json ./worker/
COPY templates/package.json ./templates/
COPY shared/package.json ./shared/

RUN --mount=type=cache,target=/root/.npm \
    npm ci --include=dev

FROM deps AS builder
WORKDIR /app

COPY tsconfig.base.json ./
COPY shared ./shared
COPY templates ./templates
COPY worker ./worker

RUN npm run build -w worker --if-present \
    && npm prune --omit=dev

FROM node:22.14.0-bookworm-slim AS runtime
WORKDIR /app

RUN --mount=type=cache,target=/var/cache/apt,sharing=locked \
    --mount=type=cache,target=/var/lib/apt,sharing=locked \
    apt-get update \
    && apt-get install -y --no-install-recommends \
      ca-certificates \
      ffmpeg \
      fonts-liberation \
      fonts-noto-color-emoji \
      libasound2 \
      libatk-bridge2.0-0 \
      libatk1.0-0 \
      libcairo2 \
      libcups2 \
      libdbus-1-3 \
      libdrm2 \
      libgbm1 \
      libglib2.0-0 \
      libnspr4 \
      libnss3 \
      libpango-1.0-0 \
      libx11-6 \
      libx11-xcb1 \
      libxcb1 \
      libxcomposite1 \
      libxdamage1 \
      libxext6 \
      libxfixes3 \
      libxrandr2 \
      libxshmfence1 \
    && rm -rf /var/lib/apt/lists/* \
    && mkdir -p /tmp/remotion-cache \
    && chown -R node:node /tmp/remotion-cache

ENV NODE_ENV=production
ENV TMPDIR=/tmp/remotion-cache

COPY --from=builder --chown=node:node --chmod=555 /app/node_modules ./node_modules
COPY --from=builder --chown=node:node --chmod=555 /app/package.json ./package.json
COPY --from=builder --chown=node:node --chmod=555 /app/shared ./shared
COPY --from=builder --chown=node:node --chmod=555 /app/templates ./templates
COPY --from=builder --chown=node:node --chmod=555 /app/worker ./worker

USER node

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD ["node", "-e", "process.exit(0)"]

CMD ["node", "worker/dist/main.js"]