#!/bin/bash
# Database backup script

TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="./backups"
BACKUP_FILE="$BACKUP_DIR/db_backup_$TIMESTAMP.sql"

# Create backup directory if it doesn't exist
mkdir -p $BACKUP_DIR

echo "🗄️  Creating database backup..."

# Extract database connection details from .env
if [ -f .env ]; then
  export $(cat .env | grep DATABASE_URL | xargs)
fi

# Create backup
if command -v pg_dump &> /dev/null; then
  pg_dump $DATABASE_URL > $BACKUP_FILE
  echo "✅ Backup created: $BACKUP_FILE"

  # Keep only last 7 backups
  ls -t $BACKUP_DIR/db_backup_*.sql | tail -n +8 | xargs -r rm
  echo "🧹 Cleaned old backups (keeping last 7)"
else
  echo "❌ pg_dump not found. Please install PostgreSQL client tools."
  exit 1
fi
