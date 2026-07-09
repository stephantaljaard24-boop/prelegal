#!/usr/bin/env bash
set -euo pipefail

docker rm -f prelegal-app >/dev/null 2>&1 || true

echo "Prelegal stopped."
