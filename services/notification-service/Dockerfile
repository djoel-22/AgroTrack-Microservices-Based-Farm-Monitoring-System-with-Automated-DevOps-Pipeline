# ── Notification Service Dockerfile ─────────────────────────────────────────
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --only=production

COPY . .

EXPOSE 3004

HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD wget -q --spider http://localhost:3004/health || exit 1

CMD ["node", "index.js"]
