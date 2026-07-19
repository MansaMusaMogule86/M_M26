FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@11.15.0 --activate
WORKDIR /app
COPY package.json pnpm-workspace.yaml turbo.json tsconfig.base.json ./
COPY services/notification-worker/package.json services/notification-worker/package.json
COPY packages/observability/package.json packages/observability/package.json
RUN pnpm install --no-frozen-lockfile
COPY services/notification-worker services/notification-worker
COPY packages/observability packages/observability
RUN pnpm --filter @moguls/observability build && pnpm --filter @moguls/notification-worker build
USER node
CMD ["node", "services/notification-worker/dist/index.js"]
