# Stage 1: Build static SPA assets with Node.js + Vite
FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ARG VITE_API_URL=http://localhost:8080
ARG NEXT_PUBLIC_API_URL=http://localhost:8080
ARG VITE_APP_NAME="MediCare Clinic Platform"
ARG VITE_ENV=production

ENV VITE_API_URL=$VITE_API_URL \
    NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    VITE_APP_NAME=$VITE_APP_NAME \
    VITE_ENV=$VITE_ENV

RUN npm run build

# Stage 2: Serve static files with Nginx
FROM nginx:1.27-alpine AS runner

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
