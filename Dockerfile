# syntax=docker/dockerfile:1
# ---------------------------------------------------------------------------
# Gemini Journal — one image serving the built SPA and the API.
# Built by Cloud Build, so Docker Desktop is not needed for local development.
# ---------------------------------------------------------------------------

# ---------- build ----------
FROM node:22-slim AS build
WORKDIR /app

# Manifests first: this layer is cached until a dependency actually changes.
COPY package.json package-lock.json* ./
COPY frontend/package.json ./frontend/
COPY backend/package.json ./backend/
RUN npm ci --workspaces --include-workspace-root

COPY . .

# The Firebase web config is public and must be inlined at build time, so it is
# passed as build args. The Gemini API key is NOT here — it is read from Secret
# Manager at runtime and never enters the image.
ARG VITE_FIREBASE_API_KEY
ARG VITE_FIREBASE_AUTH_DOMAIN
ARG VITE_FIREBASE_PROJECT_ID
ARG VITE_FIREBASE_STORAGE_BUCKET
ARG VITE_FIREBASE_MESSAGING_SENDER_ID
ARG VITE_FIREBASE_APP_ID
ENV VITE_FIREBASE_API_KEY=$VITE_FIREBASE_API_KEY \
    VITE_FIREBASE_AUTH_DOMAIN=$VITE_FIREBASE_AUTH_DOMAIN \
    VITE_FIREBASE_PROJECT_ID=$VITE_FIREBASE_PROJECT_ID \
    VITE_FIREBASE_STORAGE_BUCKET=$VITE_FIREBASE_STORAGE_BUCKET \
    VITE_FIREBASE_MESSAGING_SENDER_ID=$VITE_FIREBASE_MESSAGING_SENDER_ID \
    VITE_FIREBASE_APP_ID=$VITE_FIREBASE_APP_ID

RUN npm run build

# ---------- runtime ----------
FROM node:22-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app

# Production dependencies only: no compilers, no dev tooling in the image.
COPY package.json package-lock.json* ./
COPY backend/package.json ./backend/
RUN npm ci --omit=dev --workspace backend --include-workspace-root \
 && npm cache clean --force

COPY --from=build /app/backend/dist ./backend/dist
COPY --from=build /app/frontend/dist ./frontend/dist

# Runs unprivileged; the node image ships a `node` user for exactly this.
USER node

# Cloud Run injects PORT and the app binds to it.
ENV PORT=8080
EXPOSE 8080

CMD ["node", "backend/dist/server.js"]
