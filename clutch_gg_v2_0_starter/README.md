# CLUTCH.GG — project foundation (v2.0)

This repository is the initial implementation scaffold for the approved **CLUTCH.GG Full Technical Specification v2.0**.

## Baseline

- Frontend: React + TypeScript + Vite
- Backend: Node.js + TypeScript, modular monolith (NestJS as the implementation framework)
- Database: MySQL 8.4 LTS; a separate MySQL instance is provisioned locally for `clutch_audit_ledger`
- ORM: Prisma ORM 7 with the official MySQL/MariaDB driver adapter
- Redis 7+, BullMQ, Socket.IO Redis Adapter
- S3-compatible object storage (MinIO locally), ClamAV service
- Telegram Bot: separate Python service scaffold
- REST API prefix: `/api/v1`

The server framework (NestJS) is an implementation-level choice for the modular monolith. It does not alter the product rules in the v2.0 specification.

## Prerequisites

- Node.js 22.12+ (Node 22 LTS line)
- npm 10+
- Docker Engine + Docker Compose plugin
- Python 3.11+ only when beginning Telegram Bot implementation

Prisma ORM 7 uses ESM and a database driver adapter. The API package is therefore configured as an ESM TypeScript project.

## Local setup

Windows PowerShell users can run `./scripts/setup.ps1` to copy the development environment file, start local infrastructure, install dependencies, and generate Prisma clients.

Manual setup:

1. Copy `.env.example` to `.env` (Windows PowerShell: `Copy-Item .env.example .env`). The included credentials are development-only.
2. Start infrastructure:

   ```bash
   docker compose up -d mysql-app mysql-audit redis minio clamav
   ```

3. Install JavaScript dependencies:

   ```bash
   npm install
   ```

4. Generate both Prisma clients:

   ```bash
   npm run prisma:generate
   ```

5. Apply the initial development migrations (after the schema is reviewed):

   ```bash
   npm run db:migrate:app --workspace=@clutch/api
   npm run db:migrate:audit --workspace=@clutch/api
   ```

6. Open the MinIO console at `http://localhost:9001` (default local login: `minioadmin` / `dev_minio_password`) and create the bucket named `clutch-files`. This is required by the API readiness probe.

7. Start API and web in separate terminals:

   ```bash
   npm run dev:api
   npm run dev:web
   ```

API health endpoints (readiness returns `503` until MySQL, audit MySQL, Redis, MinIO bucket, and ClamAV are reachable):

- `GET http://localhost:3000/api/v1/health/live`
- `GET http://localhost:3000/api/v1/health/ready`

Swagger UI is available at `http://localhost:3000/api/docs` in development when `API_DOCS_ENABLED=true`. Production documentation access must be protected by the v2.0 RBAC permission `apidocs.view`; production exposure is intentionally disabled in this foundation scaffold until the authorization module is implemented.

Frontend: `http://localhost:5173`.

MinIO console: `http://localhost:9001`.

## Important safety notes

- Never use the example passwords or local Compose configuration as production credentials.
- MySQL and Redis ports are bound to loopback for local development only. Production must keep them on private networks with no public listeners.
- The development Compose file is not a production deployment. Production infrastructure, secrets management, Cloudflare/CDN/WAF, backups, PITR, restricted database grants, and CI/CD deployment approvals must be configured in the infrastructure stage.
- The isolated audit database is provisioned separately. Production migration credentials and the runtime append-only audit writer must be separate; the runtime audit account must not receive UPDATE or DELETE privileges.
- No Counter Flame public API is assumed.
- No game, ELO, or tournament business rules are implemented in this foundation commit. They will be implemented in roadmap order from v2.0.

## Roadmap entry point

The scaffold covers the initial structure for **Stage 1 — Foundation & Infrastructure**. The following work remains before this stage is complete: dependency installation and lockfile generation in the target development environment, Prisma migrations, health/readiness integration checks, storage and ClamAV wiring, full BullMQ workers, full Redis Socket.IO adapter lifecycle, backup/PITR automation, and CI validation.

The next functional stage is **Stage 2 — Accounts, Security, and Base Admin Panel**.
