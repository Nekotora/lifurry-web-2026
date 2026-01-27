# Deployment

This repo includes one-command scripts for local dev and Linux server deployment.

## Linux server (nginx + systemd)

Prereqs:
- Node.js 18+
- npm
- nginx
- systemd

Run:

```bash
sudo DOMAIN_FRONT=www.example.com DOMAIN_ADMIN=admin.example.com ./scripts/deploy.sh
```

Optional env:
- `SERVICE_NAME` (default: `lifurry`)
- `TARGET_ROOT` (default: `/var/www/lifurry`)
- `API_PORT` (default: `3001`)
- `ADMIN_ALLOW_REMOTE` (default: `true`)
- `SERVICE_USER` (example: `www-data`)
- `ENV_FILE` (default: `.env.production`)
- `FORCE_ENV=true` to rewrite the env file

The script builds `dist/` and `dist-admin/`, syncs to `TARGET_ROOT`, creates a systemd service,
and writes an nginx config.

## Local dev (Windows)

```powershell
powershell -ExecutionPolicy Bypass -File scripts\run-dev.ps1 -Admin
```

Logs are written to `logs/` in the repo root.
