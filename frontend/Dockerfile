# ── Frontend Dockerfile ─────────────────────────────────────────────────────
# Multi-stage build: Build React app, serve with Nginx

# Stage 1: Build
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies (including devDependencies for build)
RUN npm install

# Copy source code
COPY . .

# Build production bundle
ARG REACT_APP_USER_SERVICE_URL=http://localhost:3001
ARG REACT_APP_CROP_SERVICE_URL=http://localhost:3002
ARG REACT_APP_SENSOR_SERVICE_URL=http://localhost:3003
ARG REACT_APP_NOTIFICATION_SERVICE_URL=http://localhost:3004

ENV REACT_APP_USER_SERVICE_URL=$REACT_APP_USER_SERVICE_URL
ENV REACT_APP_CROP_SERVICE_URL=$REACT_APP_CROP_SERVICE_URL
ENV REACT_APP_SENSOR_SERVICE_URL=$REACT_APP_SENSOR_SERVICE_URL
ENV REACT_APP_NOTIFICATION_SERVICE_URL=$REACT_APP_NOTIFICATION_SERVICE_URL

RUN npm run build

# Stage 2: Serve with Nginx
FROM nginx:alpine

# Copy built React app from builder stage
COPY --from=builder /app/build /usr/share/nginx/html

# Copy custom Nginx config for React Router SPA support
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=10s --retries=3 \
  CMD wget -q --spider http://localhost:80 || exit 1

CMD ["nginx", "-g", "daemon off;"]
