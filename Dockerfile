# Stage 1: build dos assets estáticos (sem arquivos .env*)
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY index.html vite.config.js tailwind.config.js postcss.config.js ./
COPY src ./src
COPY public ./public
RUN npm run build

# Stage 2: runtime enxuto para servir dist/ + POST /api/lead
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY package.json server.js ./
COPY api ./api
COPY --from=builder /app/dist ./dist
EXPOSE 3000
CMD ["node", "server.js"]
