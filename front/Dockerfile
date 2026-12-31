# syntax=docker/dockerfile:1

# =========================================================
# Build: export estático do Next.js (gera /app/out)
# =========================================================
FROM node:24-bookworm-slim AS builder

WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build


# =========================================================
# Produção: nginx servindo os arquivos estáticos
# =========================================================
FROM nginx:1.27-alpine AS production

# Sem a variável o nginx não sobe
ENV MAX_UPLOAD_MB=100

# Template renderizado na partida; API_UPSTREAM é o destino do /api (ver docker-compose.yml)
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=builder /app/out /usr/share/nginx/html

EXPOSE 80
