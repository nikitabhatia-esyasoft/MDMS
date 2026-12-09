FROM node:22-bookworm-slim AS build

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

COPY . .

ARG VITE_PHASE2_API_URL=/api
ARG VITE_METER_HUB_URL=/hubs/meters
ARG VITE_COMMAND_HUB_URL=/hubs/commands
ARG VITE_GOOGLE_MAPS_API_KEY=
ARG VITE_GOOGLE_MAPS_MAP_ID=DEMO_MAP_ID

ENV VITE_PHASE2_API_URL=${VITE_PHASE2_API_URL}
ENV VITE_METER_HUB_URL=${VITE_METER_HUB_URL}
ENV VITE_COMMAND_HUB_URL=${VITE_COMMAND_HUB_URL}
ENV VITE_GOOGLE_MAPS_API_KEY=${VITE_GOOGLE_MAPS_API_KEY}
ENV VITE_GOOGLE_MAPS_MAP_ID=${VITE_GOOGLE_MAPS_MAP_ID}

RUN npm run build

FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -q -O /dev/null http://127.0.0.1:8080/health || exit 1

CMD ["nginx", "-g", "daemon off;"]
