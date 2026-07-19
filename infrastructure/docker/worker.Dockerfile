FROM node:22-bookworm-slim
RUN corepack enable && corepack prepare pnpm@11.15.0 --activate
WORKDIR /app
COPY . .
RUN pnpm install --frozen-lockfile
RUN pnpm --filter @moguls/worker build
CMD ["pnpm","--filter","@moguls/worker","start"]
