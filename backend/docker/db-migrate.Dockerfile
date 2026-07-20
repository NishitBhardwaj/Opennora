FROM node:20-alpine
WORKDIR /app

COPY pnpm-workspace.yaml package.json turbo.json ./
COPY packages/database/package.json packages/database/
COPY packages/auth/package.json packages/auth/
COPY packages/common/package.json packages/common/
COPY packages/ui/package.json packages/ui/
COPY apps/api/package.json apps/api/

RUN corepack enable && (pnpm install --frozen-lockfile || pnpm install)

COPY . .
RUN pnpm --filter @openora/database generate

EXPOSE 4000
CMD ["pnpm", "db:migrate"]
