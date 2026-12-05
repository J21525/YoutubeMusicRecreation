# --- Etapa 1: compilar la aplicación ---
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# --- Etapa 2: servirla con nginx ---
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
# La imagen de nginx sustituye ${NAVIDROME_URL} al arrancar (solo variables de entorno definidas)
COPY nginx.conf /etc/nginx/templates/default.conf.template
ENV NAVIDROME_URL=http://navidrome:4533
EXPOSE 80
