# Openora — API (NestJS) Dockerfile
FROM node:20-alpine AS base
RUN corepack enable
WORKDIR /app

# Copy workspace manifests
COPY pnpm-workspace.yaml package.json turbo.json ./
COPY packages/database/package.json packages/database/
COPY packages/auth/package.json packages/auth/
COPY packages/common/package.json packages/common/
COPY packages/ui/package.json packages/ui/
COPY apps/api/package.json apps/api/

RUN pnpm install --frozen-lockfile || pnpm install

COPY . .
RUN pnpm --filter @openora/database generate
RUN pnpm --filter @openora/api build

EXPOSE 4000
CMD ["pnpm", "--filter", "@openora/api", "start"]
