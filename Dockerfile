# ---------- STAGE 1: BUILD ----------
FROM node:20-slim AS builder
WORKDIR /app

# Evita download do Chromium se tiver Puppeteer
ENV PUPPETEER_SKIP_DOWNLOAD=true

# Instala dependências com devDependencies
COPY package*.json ./
RUN npm install --no-audit --fund=false

# Copia o código
COPY . .

# Build (ts-node existe aqui)
RUN npm run build

# Prune (remove devDependencies APÓS o build)
RUN npm prune --omit=dev


# ---------- STAGE 2: RUNTIME ----------
FROM node:20-slim AS runtime
WORKDIR /app

COPY --from=builder /app .

ENV NODE_ENV=production
EXPOSE 3333

CMD ["node", "build/src/scripts/StartServer.js"]
