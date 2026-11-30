# syntax=docker/dockerfile:1

# ---------- Build ----------
FROM node:20-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Modo local: login/registro con el backend propio (JWT), sin Cognito.
# VITE_API_URL queda vacía a propósito: el front llama a "/api-v1/..." en su
# mismo origen y Nginx (ver nginx.conf) reparte cada ruta al microservicio.
ENV VITE_AUTH_MODE=local
ENV VITE_API_URL=

RUN npm run build

# ---------- Runtime ----------
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
