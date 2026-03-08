#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

SERVICE_NAME="${SERVICE_NAME:-lifurry}"
TARGET_ROOT="${TARGET_ROOT:-/var/www/${SERVICE_NAME}}"
DOMAIN_FRONT="${DOMAIN_FRONT:-}"
DOMAIN_ADMIN="${DOMAIN_ADMIN:-}"
API_PORT="${API_PORT:-3001}"
API_UPSTREAM="${API_UPSTREAM:-}"
ADMIN_ALLOW_REMOTE="${ADMIN_ALLOW_REMOTE:-true}"
ENV_FILE="${ENV_FILE:-$ROOT_DIR/.env.production}"
SERVICE_USER="${SERVICE_USER:-}"
FORCE_ENV="${FORCE_ENV:-false}"

NODE_BIN="${NODE_BIN:-}"
NPM_BIN="${NPM_BIN:-}"

usage() {
  cat <<'EOF'
Usage:
  sudo DOMAIN_FRONT=www.example.com DOMAIN_ADMIN=admin.example.com ./scripts/deploy.sh

Optional env:
  SERVICE_NAME=lifurry
  TARGET_ROOT=/var/www/lifurry
  API_PORT=3001
  API_UPSTREAM=https://api.lifurry.com   (external API for /api/v0/ routes)
  ADMIN_ALLOW_REMOTE=true|false
  SERVICE_USER=www-data
  ENV_FILE=/path/to/.env.production
  FORCE_ENV=true|false
  NODE_BIN=/usr/bin/node
  NPM_BIN=/usr/bin/npm
EOF
}

die() {
  echo "error: $*" >&2
  exit 1
}

require_root() {
  if [[ "${EUID:-$(id -u)}" -ne 0 ]]; then
    die "run as root (sudo)"
  fi
}

run_as_user() {
  if [[ -n "${SUDO_USER:-}" && "${SUDO_USER}" != "root" ]]; then
    sudo -u "${SUDO_USER}" -H "$@"
  else
    "$@"
  fi
}

run_in_dir() {
  local dir="$1"
  shift
  (cd "$dir" && run_as_user "$@")
}

run_in_dir_root() {
  local dir="$1"
  shift
  (cd "$dir" && "$@")
}

npm_install() {
  local dir="$1"
  if [[ -f "$dir/package-lock.json" ]]; then
    run_in_dir "$dir" "$NPM_BIN" ci || run_in_dir "$dir" "$NPM_BIN" install
  else
    run_in_dir "$dir" "$NPM_BIN" install
  fi
}

npm_install_root() {
  local dir="$1"
  if [[ -f "$dir/package-lock.json" ]]; then
    run_in_dir_root "$dir" "$NPM_BIN" ci || run_in_dir_root "$dir" "$NPM_BIN" install
  else
    run_in_dir_root "$dir" "$NPM_BIN" install
  fi
}

sync_dir() {
  local src="$1"
  local dest="$2"
  [[ -d "$src" ]] || die "missing build output: $src"
  mkdir -p "$dest"
  if command -v rsync >/dev/null 2>&1; then
    rsync -a --delete "$src"/ "$dest"/
  else
    rm -rf "${dest:?}/"*
    cp -a "$src"/. "$dest"/
  fi
}

sync_backend() {
  local src="$1"
  local dest="$2"
  [[ -d "$src" ]] || die "missing backend dir: $src"
  mkdir -p "$dest"
  if command -v rsync >/dev/null 2>&1; then
    rsync -a --delete --exclude node_modules --exclude uploads --exclude db.json "$src"/ "$dest"/
  else
    local tmp_db=""
    local tmp_uploads=""
    if [[ -f "$dest/db.json" ]]; then
      tmp_db="$(mktemp)"
      cp -a "$dest/db.json" "$tmp_db"
    fi
    if [[ -d "$dest/uploads" ]]; then
      tmp_uploads="$(mktemp -d)"
      cp -a "$dest/uploads/." "$tmp_uploads"/
    fi
    rm -rf "${dest:?}/"*
    cp -a "$src"/. "$dest"/
    rm -rf "$dest/node_modules" "$dest/uploads" "$dest/db.json"
    if [[ -n "$tmp_db" ]]; then
      cp -a "$tmp_db" "$dest/db.json"
      rm -f "$tmp_db"
    fi
    if [[ -n "$tmp_uploads" ]]; then
      mkdir -p "$dest/uploads"
      cp -a "$tmp_uploads/." "$dest/uploads"/
      rm -rf "$tmp_uploads"
    fi
  fi
}

write_env() {
  mkdir -p "$(dirname "$ENV_FILE")"
  cat > "$ENV_FILE" <<EOF
VITE_API_URL=/api
VITE_ADMIN_URL=https://${DOMAIN_ADMIN}
VITE_FRONT_URL=https://${DOMAIN_FRONT}
VITE_ADMIN_ALLOW_REMOTE=${ADMIN_ALLOW_REMOTE}
EOF
}

write_systemd_service() {
  local service_path="/etc/systemd/system/${SERVICE_NAME}.service"
  cat > "$service_path" <<EOF
[Unit]
Description=Lifurry backend
After=network.target

[Service]
Type=simple
WorkingDirectory=${TARGET_ROOT}/server
Environment=NODE_ENV=production
Environment=PORT=${API_PORT}
Environment=ADMIN_ALLOW_REMOTE=${ADMIN_ALLOW_REMOTE}
Environment=VITE_ADMIN_ALLOW_REMOTE=${ADMIN_ALLOW_REMOTE}
ExecStart=${NODE_BIN} server.js
Restart=always
RestartSec=5
EOF
  if [[ -n "$SERVICE_USER" ]]; then
    echo "User=${SERVICE_USER}" >> "$service_path"
  fi
  cat >> "$service_path" <<EOF

[Install]
WantedBy=multi-user.target
EOF
}

write_nginx_config() {
  local conf_path=""
  if [[ -d /etc/nginx/sites-available ]]; then
    mkdir -p /etc/nginx/sites-enabled
    conf_path="/etc/nginx/sites-available/${SERVICE_NAME}.conf"
  else
    conf_path="/etc/nginx/conf.d/${SERVICE_NAME}.conf"
  fi

  # Derive the bare domain from DOMAIN_FRONT for non-www redirect
  local BARE_DOMAIN=""
  if [[ "$DOMAIN_FRONT" == www.* ]]; then
    BARE_DOMAIN="${DOMAIN_FRONT#www.}"
  fi

  cat > "$conf_path" <<EOF
# Redirect bare domain to www (both HTTP and HTTPS)
$(if [[ -n "$BARE_DOMAIN" ]]; then cat <<REDIR
server {
  listen 80;
  listen 443 ssl;
  server_name ${BARE_DOMAIN};

  # SSL certs will be filled by certbot; these lines are placeholders
  # that certbot --nginx will replace. If running without certbot on
  # port 443 Nginx will warn but the port-80 redirect still works.
  ssl_reject_handshake on;

  return 301 \$scheme://${DOMAIN_FRONT}\$request_uri;
}
REDIR
fi)

server {
  listen 80;
  server_name ${DOMAIN_FRONT};
  client_max_body_size 20m;

  root ${TARGET_ROOT}/dist;
  index index.html;

  location / {
    try_files \$uri /index.html;
  }

$(if [[ -n "$API_UPSTREAM" ]]; then cat <<UPSTREAM
  # External API (OAuth, user accounts)
  location /api/v0/ {
    proxy_pass ${API_UPSTREAM}/api/v0/;
    proxy_set_header Host \$proxy_host;
    proxy_set_header X-Real-IP \$remote_addr;
    proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto \$scheme;
    proxy_ssl_server_name on;
  }

UPSTREAM
fi)
  # Local CMS API
  location /api/ {
    proxy_pass http://127.0.0.1:${API_PORT};
    proxy_set_header Host \$host;
    proxy_set_header X-Real-IP \$remote_addr;
    proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto \$scheme;
  }

  location /uploads/ {
    alias ${TARGET_ROOT}/server/uploads/;
    expires 30d;
    add_header Cache-Control "public, immutable";
    try_files \$uri =404;
  }
}

server {
  listen 80;
  server_name ${DOMAIN_ADMIN};
  client_max_body_size 20m;

  root ${TARGET_ROOT}/dist-admin;
  index index.html;

  location / {
    try_files \$uri /index.html;
  }

$(if [[ -n "$API_UPSTREAM" ]]; then cat <<UPSTREAM
  # External API (OAuth, user accounts)
  location /api/v0/ {
    proxy_pass ${API_UPSTREAM}/api/v0/;
    proxy_set_header Host \$proxy_host;
    proxy_set_header X-Real-IP \$remote_addr;
    proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto \$scheme;
    proxy_ssl_server_name on;
  }

UPSTREAM
fi)
  # Local CMS API
  location /api/ {
    proxy_pass http://127.0.0.1:${API_PORT};
    proxy_set_header Host \$host;
    proxy_set_header X-Real-IP \$remote_addr;
    proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto \$scheme;
  }

  location /uploads/ {
    alias ${TARGET_ROOT}/server/uploads/;
    expires 30d;
    add_header Cache-Control "public, immutable";
    try_files \$uri =404;
  }
}
EOF

  if [[ -d /etc/nginx/sites-available ]]; then
    ln -sf "$conf_path" "/etc/nginx/sites-enabled/${SERVICE_NAME}.conf"
  fi
}

backup_data() {
  local backup_root="/root/lifurry-backups"
  local ts
  ts=$(date +%Y%m%d-%H%M%S)
  local backup_dir="$backup_root/pre-deploy-$ts"

  if [[ ! -f "$TARGET_ROOT/server/db.json" ]] && [[ ! -d "$TARGET_ROOT/server/uploads" ]]; then
    echo "No existing data to back up, skipping pre-deploy backup."
    return 0
  fi

  echo "Backing up production data before deploy..."
  mkdir -p "$backup_dir"

  if [[ -f "$TARGET_ROOT/server/db.json" ]]; then
    cp -a "$TARGET_ROOT/server/db.json" "$backup_dir/db.json"
  fi
  if [[ -d "$TARGET_ROOT/server/uploads" ]]; then
    cp -a "$TARGET_ROOT/server/uploads" "$backup_dir/uploads"
  fi

  ln -sfn "$backup_dir" "$backup_root/latest"
  echo "Pre-deploy backup saved to $backup_dir"
}

main() {
  if [[ -z "$DOMAIN_FRONT" || -z "$DOMAIN_ADMIN" ]]; then
    usage
    die "DOMAIN_FRONT and DOMAIN_ADMIN are required"
  fi
  if [[ "$DOMAIN_FRONT" == "$DOMAIN_ADMIN" ]]; then
    die "DOMAIN_FRONT and DOMAIN_ADMIN must be different"
  fi

  require_root

  NODE_BIN="${NODE_BIN:-$(command -v node || true)}"
  NPM_BIN="${NPM_BIN:-$(command -v npm || true)}"
  [[ -n "$NODE_BIN" ]] || die "node not found in PATH"
  [[ -n "$NPM_BIN" ]] || die "npm not found in PATH"

  command -v nginx >/dev/null 2>&1 || die "nginx not found"
  command -v systemctl >/dev/null 2>&1 || die "systemctl not found"

  if [[ -n "$SERVICE_USER" ]] && ! id "$SERVICE_USER" >/dev/null 2>&1; then
    die "SERVICE_USER does not exist: $SERVICE_USER"
  fi

  if [[ ! -f "$ENV_FILE" || "$FORCE_ENV" == "true" ]]; then
    echo "Writing env file: $ENV_FILE"
    write_env
  else
    echo "Using existing env file: $ENV_FILE (set FORCE_ENV=true to overwrite)"
  fi

  echo "Installing frontend dependencies..."
  npm_install "$ROOT_DIR"

  echo "Building frontend..."
  run_in_dir "$ROOT_DIR" "$NPM_BIN" run build

  echo "Building admin..."
  run_in_dir "$ROOT_DIR" "$NPM_BIN" run build:admin

  backup_data

  echo "Syncing static assets to $TARGET_ROOT..."
  sync_dir "$ROOT_DIR/dist" "$TARGET_ROOT/dist"
  sync_dir "$ROOT_DIR/dist-admin" "$TARGET_ROOT/dist-admin"

  echo "Syncing backend code to $TARGET_ROOT..."
  sync_backend "$ROOT_DIR/server" "$TARGET_ROOT/server"

  if [[ ! -f "$TARGET_ROOT/server/db.json" && -f "$ROOT_DIR/server/db.json" ]]; then
    cp -a "$ROOT_DIR/server/db.json" "$TARGET_ROOT/server/db.json"
  fi
  mkdir -p "$TARGET_ROOT/server/uploads"

  echo "Installing backend dependencies in $TARGET_ROOT..."
  npm_install_root "$TARGET_ROOT/server"

  if [[ -n "$SERVICE_USER" ]]; then
    chown -R "$SERVICE_USER":"$SERVICE_USER" "$TARGET_ROOT/server/uploads" || true
    if [[ -f "$TARGET_ROOT/server/db.json" ]]; then
      chown "$SERVICE_USER":"$SERVICE_USER" "$TARGET_ROOT/server/db.json" || true
    fi
  fi

  echo "Configuring systemd service..."
  write_systemd_service
  systemctl daemon-reload
  systemctl enable --now "$SERVICE_NAME"

  echo "Configuring nginx..."
  write_nginx_config
  nginx -t
  systemctl reload nginx

  echo "Done."
  echo "Front: http://${DOMAIN_FRONT}"
  echo "Admin: http://${DOMAIN_ADMIN}"
  echo "API: http://127.0.0.1:${API_PORT}"
}

main "$@"
