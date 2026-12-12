# Multi-stage, non-root, zero-network stdio image for XuanSeal BaZi & Chinese Solar Calendar MCP.
FROM node:22.21.1-bookworm-slim AS builder

WORKDIR /build

RUN corepack enable && corepack prepare pnpm@10 --activate

COPY package.json pnpm-lock.yaml tsconfig.json ./
RUN pnpm install --frozen-lockfile --ignore-scripts

COPY src ./src
RUN pnpm run build && pnpm prune --prod

FROM node:22.21.1-bookworm-slim AS runtime

WORKDIR /app

ENV NODE_ENV=production

COPY package.json LICENSE README.md README.zh.md server.json ./
COPY --from=builder /build/node_modules ./node_modules
COPY --from=builder /build/dist ./dist

USER node

ENTRYPOINT ["node", "/app/dist/mcp/cli.js"]
