# syntax=docker/dockerfile:1

# =========================================================
# Build
# =========================================================
FROM node:24-bookworm-slim AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Gera o Prisma Client a partir do schema.prisma commitado
RUN npx prisma generate
RUN npm run build


# =========================================================
# Produção
# =========================================================
FROM node:24-bookworm-slim AS production

WORKDIR /app

ENV NODE_ENV=production

# O Prisma CLI (migrate deploy) procura o OpenSSL
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /app/dist ./dist
COPY prisma ./prisma
COPY prisma.config.ts ./prisma.config.ts

RUN mkdir -p uploads && chown node:node uploads

USER node

CMD ["node", "dist/main.js"]
