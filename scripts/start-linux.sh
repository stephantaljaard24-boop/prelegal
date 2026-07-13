#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

podman build --pull=newer -t prelegal .
podman rm -f prelegal-app >/dev/null 2>&1 || true
podman volume create prelegal-data >/dev/null 2>&1 || true
podman run -d --name prelegal-app -p 8000:8000 --env-file .env -v prelegal-data:/data prelegal

echo "Prelegal is running at http://localhost:8000"
