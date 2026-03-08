#!/usr/bin/env bash
# Pull production data (db.json + uploads/) to local data/production/
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
LOCAL_DATA="$PROJECT_DIR/data/production"

PROXY_HOST="110.42.70.115"
APP_HOST="110.42.70.67"
REMOTE_BASE="/root/lifurry-main/server"

SSH_KEY="${SSH_KEY:-}"
SSH_BASE="-o StrictHostKeyChecking=no -o ConnectTimeout=10"
KEY_OPT=""
if [[ -n "$SSH_KEY" ]]; then
  KEY_OPT="-i $SSH_KEY"
fi

PROXY_CMD="ProxyCommand=ssh $SSH_BASE $KEY_OPT -W %h:%p root@$PROXY_HOST"

die() { echo "[ERROR] $*" >&2; exit 1; }

mkdir -p "$LOCAL_DATA/uploads"

echo "==> Pulling production data from $APP_HOST (via proxy $PROXY_HOST)"

# Try rsync first (incremental), fall back to scp
if command -v rsync >/dev/null 2>&1; then
  echo "Using rsync (incremental sync)..."
  rsync -avz --progress \
    -e "ssh $SSH_BASE $KEY_OPT -o '$PROXY_CMD'" \
    "root@$APP_HOST:$REMOTE_BASE/db.json" \
    "$LOCAL_DATA/db.json"

  rsync -avz --progress --delete \
    -e "ssh $SSH_BASE $KEY_OPT -o '$PROXY_CMD'" \
    "root@$APP_HOST:$REMOTE_BASE/uploads/" \
    "$LOCAL_DATA/uploads/"
else
  echo "rsync not found, using scp..."
  scp $SSH_BASE $KEY_OPT -o "$PROXY_CMD" \
    "root@$APP_HOST:$REMOTE_BASE/db.json" \
    "$LOCAL_DATA/db.json"

  # Use tar+ssh to avoid scp -r nesting issue
  echo "Syncing uploads..."
  ssh $SSH_BASE $KEY_OPT -o "$PROXY_CMD" \
    "root@$APP_HOST" "tar -C $REMOTE_BASE/uploads -cf - ." \
    | tar -C "$LOCAL_DATA/uploads" -xf -
fi

# Summary
DB_SIZE=$(wc -c < "$LOCAL_DATA/db.json" 2>/dev/null || echo 0)
UPLOAD_COUNT=$(find "$LOCAL_DATA/uploads" -type f ! -name '.gitkeep' 2>/dev/null | wc -l)
echo ""
echo "==> Done!"
echo "    db.json: ${DB_SIZE} bytes"
echo "    uploads: ${UPLOAD_COUNT} files"
echo "    location: $LOCAL_DATA"
