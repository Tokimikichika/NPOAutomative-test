#!/bin/sh
set -e

echo "Waiting for PostgreSQL to be ready..."
node dist/database/wait-for-postgres.js

# Запускаем seed скрипт, если база пустая (опционально)
if [ "$RUN_SEED" = "true" ]; then
  echo "Running seed script..."
  if [ -f "dist/database/seeds/seed.js" ]; then
    node dist/database/seeds/seed.js || echo "Seed script completed or skipped"
  else
    echo "Seed script not found, skipping..."
  fi
fi

# Запускаем приложение
echo "Starting application..."
exec node dist/main.js

