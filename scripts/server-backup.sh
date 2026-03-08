#!/usr/bin/env bash
# Daily cron backup for LiFurry production data
# cron: 0 3 * * * /root/lifurry-main/scripts/server-backup.sh >> /var/log/lifurry-backup.log 2>&1
set -euo pipefail

SOURCE_DIR="/root/lifurry-main/server"
BACKUP_ROOT="/root/lifurry-backups"
RETENTION_DAYS=30

TODAY=$(date +%Y-%m-%d)
BACKUP_DIR="$BACKUP_ROOT/$TODAY"

die() { echo "[ERROR] $(date '+%F %T') $*" >&2; exit 1; }
log() { echo "[backup] $(date '+%F %T') $*"; }

# Idempotent: skip if today's backup already exists
if [[ -d "$BACKUP_DIR" ]]; then
  log "Backup for $TODAY already exists, skipping."
  exit 0
fi

[[ -f "$SOURCE_DIR/db.json" ]] || die "db.json not found at $SOURCE_DIR/db.json"

mkdir -p "$BACKUP_DIR"

# Backup db.json
cp -a "$SOURCE_DIR/db.json" "$BACKUP_DIR/db.json"
log "Backed up db.json"

# Backup uploads/
if [[ -d "$SOURCE_DIR/uploads" ]]; then
  cp -a "$SOURCE_DIR/uploads" "$BACKUP_DIR/uploads"
  log "Backed up uploads/"
fi

# Update latest symlink
ln -sfn "$BACKUP_DIR" "$BACKUP_ROOT/latest"

# Clean up old backups (older than RETENTION_DAYS)
find "$BACKUP_ROOT" -maxdepth 1 -type d -name '20*' -mtime +$RETENTION_DAYS -exec rm -rf {} + 2>/dev/null || true

REMAINING=$(find "$BACKUP_ROOT" -maxdepth 1 -type d -name '20*' | wc -l)
log "Done. Backup at $BACKUP_DIR ($REMAINING backups retained)"
