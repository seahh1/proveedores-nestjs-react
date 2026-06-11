FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx nest build gateway \
  && npx nest build users-service \
  && npx nest build token-service \
  && npx nest build proveedores-service \
  && npx nest build notifications-service

FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist

CMD ["node", "dist/apps/gateway/main.js"]
