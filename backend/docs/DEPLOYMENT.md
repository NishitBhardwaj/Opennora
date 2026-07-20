# Openora Deployment

## Local development

```bash
# 1. Start Postgres + Redis
docker compose -f docker/docker-compose.yml up -d

# 2. Install dependencies
pnpm install

# 3. Generate Prisma client + apply migrations
pnpm db:generate
pnpm db:migrate

# 4. Run everything
pnpm dev
```

## Services (default ports)

| App              | Port | URL                          |
|------------------|------|------------------------------|
| API (NestJS)     | 4000 | http://localhost:4000/docs   |
| Customer Web     | 3000 | http://localhost:3000        |
| Seller Dashboard | 3001 | http://localhost:3001        |
| Admin Dashboard  | 3002 | http://localhost:3002        |

## Production build

```bash
pnpm build
```

Dockerfiles are provided in `docker/` for the API and customer-web. Build
images and deploy behind Nginx / a load balancer. For S3/Cloudinary, Stripe,
and email/SMS, supply credentials via environment variables (see
`apps/api/.env.example`).
