# ---------- Etapa 1: construir la web ----------
FROM node:22-slim AS build
WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Las variables VITE_ se "hornean" dentro del código al construir
ARG VITE_NAVIDROME_USER
ARG VITE_NAVIDROME_PASSWORD
ENV VITE_NAVIDROME_USER=$VITE_NAVIDROME_USER
ENV VITE_NAVIDROME_PASSWORD=$VITE_NAVIDROME_PASSWORD

RUN npm run build

# ---------- Etapa 2: servir con nginx ----------
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html

# nginx reemplaza ${NAVIDROME_URL} por la variable de entorno al arrancar
COPY nginx.conf /etc/nginx/templates/default.conf.template