# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build application
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production

# Copy built application from builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
# Ensure wait-for-postgres.js is available (create directory and copy file)
RUN mkdir -p ./dist/database
COPY --from=builder /app/src/database/wait-for-postgres.js ./dist/database/wait-for-postgres.js

# Copy entrypoint script
COPY docker-entrypoint.sh ./
RUN chmod +x docker-entrypoint.sh

# Expose port
EXPOSE 3000

# Start application with entrypoint
ENTRYPOINT ["./docker-entrypoint.sh"]

