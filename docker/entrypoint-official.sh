#!/usr/bin/env bash
set -euo pipefail
cd /app
npm ci --no-audit --no-fund
exec bash run-verifier.sh
