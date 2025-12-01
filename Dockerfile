FROM node:18-alpine

WORKDIR /app
ENV PUPPETEER_SKIP_DOWNLOAD=true

# Instala as dependências (inclui dev para permitir o build)
COPY package*.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --registry=https://registry.npmjs.org --no-audit --fund=false

# Copia o restante do código e compila
COPY . .
RUN npm run build && npm prune --omit=dev

ENV NODE_ENV=production
EXPOSE 3333
CMD ["node", "build/src/scripts/StartServer.js"]
