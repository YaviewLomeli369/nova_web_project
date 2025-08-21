# Etapa 1: build
# FROM node:20-alpine AS build
FROM node:20-bullseye AS build
WORKDIR /app

# Copiar package.json y package-lock.json
COPY package*.json ./

# Instalar dependencias
RUN npm install --legacy-peer-deps

# Copiar frontend + shared + assets
COPY client/ ./client/
COPY shared/ ./shared/
COPY attached_assets/ ./attached_assets/
COPY server/ ./server/

# Build
WORKDIR /app/client
RUN npm run build:frontend

# Build backend
WORKDIR /app/server
RUN npm run build:backend

# Etapa 2: Nginx
FROM nginx:alpine
COPY --from=build /app/client/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]