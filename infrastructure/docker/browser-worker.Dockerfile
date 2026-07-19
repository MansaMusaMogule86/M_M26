FROM node:22-bookworm-slim
RUN corepack enable && corepack prepare pnpm@11.15.0 --activate
WORKDIR /app
COPY . .
RUN pnpm install --frozen-lockfile
RUN pnpm --filter @moguls/browser-worker exec playwright install --with-deps chromium
RUN pnpm --filter @moguls/browser-worker build
EXPOSE 4200
CMD ["pnpm","--filter","@moguls/browser-worker","start"]
