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

COPY tsconfig.base.json ./
COPY shared ./shared
COPY database ./database
COPY templates ./templates
COPY api ./api

RUN npm run build -w @videoai/shared --if-present \
    && DATABASE_URL="postgresql://build:build@localhost:5432/build" npm run build -w @videoai/database \
    && npm run build -w @videoai/templates --if-present \
    && npm run build -w api \
    && npm prune --omit=dev

FROM node:22.14.0-bookworm-slim AS runtime
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3001

COPY --from=builder --chown=node:node --chmod=555 /app/node_modules ./node_modules
COPY --from=builder --chown=node:node --chmod=555 /app/package.json ./package.json
COPY --from=builder --chown=node:node --chmod=555 /app/shared ./shared
COPY --from=builder --chown=node:node --chmod=555 /app/database ./database
COPY --from=builder --chown=node:node --chmod=555 /app/templates ./templates
COPY --from=builder --chown=node:node --chmod=555 /app/api/package.json ./api/package.json
COPY --from=builder --chown=node:node --chmod=555 /app/api/dist ./api/dist

USER node
EXPOSE 3001

HEALTHCHECK --interval=15s --timeout=5s --start-period=15s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3001/api/health').then((r) => { if (!r.ok) process.exit(1); }).catch(() => process.exit(1))"]

CMD ["node", "api/dist/main.js"]