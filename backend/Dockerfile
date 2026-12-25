# Production image of the API, built in two stages.

# Stage 1: install only the production packages (no Jest, no ESLint).
FROM node:22-alpine AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Stage 2: the final image has the packages and our code, nothing else.
FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .
# Do not run as root inside the container.
USER node
EXPOSE 5000
CMD ["node", "src/server.js"]
