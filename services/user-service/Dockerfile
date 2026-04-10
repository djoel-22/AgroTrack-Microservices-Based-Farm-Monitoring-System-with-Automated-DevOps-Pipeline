# ── User Service Dockerfile ─────────────────────────────────────────────────
# Multi-stage not needed for Node – keeping it minimal with alpine

# Use Node 18 LTS on Alpine for a small image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files first (leverages Docker layer caching)
COPY package*.json ./

# Install production dependencies only
RUN npm ci --only=production

# Copy source code
COPY . .

# Expose service port
EXPOSE 3001

# Health check – Docker will poll this endpoint
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD wget -q --spider http://localhost:3001/health || exit 1

# Run the service
CMD ["node", "index.js"]
