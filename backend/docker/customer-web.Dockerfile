# Openora — Customer Web (Next.js) Dockerfile
FROM node:20-alpine AS base
RUN corepack enable
WORKDIR /app

COPY pnpm-workspace.yaml package.json turbo.json ./
COPY packages/database/package.json packages/database/
COPY packages/auth/package.json packages/auth/
COPY packages/common/package.json packages/common/
COPY packages/ui/package.json packages/ui/
COPY apps/customer-web/package.json apps/customer-web/

RUN pnpm install --frozen-lockfile || pnpm install

COPY . .
RUN pnpm --filter @openora/customer-web build

EXPOSE 3000
CMD ["pnpm", "--filter", "@openora/customer-web", "start"]
