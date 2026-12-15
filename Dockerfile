# syntax=docker/dockerfile:1
# Imagen única para el monorepo (dev). Stages:
#   base      → Node + pnpm + openssl (Prisma)
#   deps      → instala TODO el workspace + compila @talentia/shared (reproducible)
#   api-dev   → arranca el backend NestJS en watch
#   web-dev   → arranca el frontend Next en watch
# El código se monta por bind-mount en docker-compose; node_modules y shared/dist se
# "sombrean" con volúmenes para no pisar lo instalado/compilado en la imagen.
# Los stages de build/prod (imágenes delgadas para Cloud Run) se agregan en el hito de deploy.

FROM node:22-bookworm-slim AS base
ENV PNPM_HOME=/pnpm
ENV PATH="$PNPM_HOME:$PATH"
# openssl: requerido por Prisma. ca-certificates: TLS saliente.
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
WORKDIR /app

# ---- deps: cacheado por los manifiestos; instala y compila shared ----
FROM base AS deps
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json turbo.json ./
COPY packages/config/package.json packages/config/
COPY packages/shared/package.json packages/shared/
COPY packages/ai-client/package.json packages/ai-client/
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
# El schema debe existir antes del install: el postinstall de api corre `prisma generate`.
COPY apps/api/prisma apps/api/prisma
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile
# Compila @talentia/shared dentro de la imagen (CJS para api, ESM para Next).
# tsconfig de shared extiende el base de packages/config → copiarlo también.
COPY packages/config/tsconfig.base.json packages/config/
COPY packages/shared/tsconfig.json packages/shared/tsconfig.esm.json packages/shared/
COPY packages/shared/src packages/shared/src
RUN pnpm --filter @talentia/shared build

# ---- api-dev ----
FROM deps AS api-dev
EXPOSE 3001
CMD ["pnpm", "--filter", "@talentia/api", "dev"]

# ---- web-dev ----
FROM deps AS web-dev
EXPOSE 3000
CMD ["pnpm", "--filter", "@talentia/web", "exec", "next", "dev", "-H", "0.0.0.0", "-p", "3000"]
