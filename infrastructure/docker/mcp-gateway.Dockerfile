FROM node:22-bookworm-slim
RUN corepack enable && corepack prepare pnpm@11.15.0 --activate
WORKDIR /app
COPY . .
RUN pnpm install --frozen-lockfile
RUN pnpm --filter @moguls/mcp-gateway build
EXPOSE 4100
CMD ["pnpm","--filter","@moguls/mcp-gateway","start"]
