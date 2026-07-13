#!/usr/bin/env bash
set -euo pipefail

podman rm -f prelegal-app >/dev/null 2>&1 || true

echo "Prelegal stopped."
