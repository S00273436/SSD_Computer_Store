FROM node:20-alpine AS build

WORKDIR /app

# Install dependencies using lockfile when available.
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build -- --configuration production

FROM nginx:1.27-alpine AS runtime

# Configure Nginx for Angular SPA routing.
RUN printf 'server {\n  listen 80;\n  server_name _;\n  root /usr/share/nginx/html;\n  index index.html;\n\n  location / {\n    try_files $uri $uri/ /index.html;\n  }\n\n  location ~* \\.(?:css|js|mjs|map|svg|jpg|jpeg|gif|png|woff2?)$ {\n    expires 1y;\n    add_header Cache-Control "public, immutable";\n    access_log off;\n  }\n}\n' > /etc/nginx/conf.d/default.conf

COPY --from=build /app/dist/frontend2025-IvanMarchenkoS00273436/browser /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
