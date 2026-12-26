FROM node:22-bookworm-slim

ENV NODE_ENV=production
ENV HOME=/tmp

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

RUN groupadd --system api \
    && useradd --system --gid api --no-create-home api \
    && chown -R api:api /app

COPY --chown=api:api . .

USER api

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 5000) + '/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server.js"]
