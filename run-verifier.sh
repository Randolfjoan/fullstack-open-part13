#!/usr/bin/env bash
# Runs, against the SAME running application:
#   1. the OFFICIAL autograding suite (files copied verbatim from
#      fullstack-hy2020/tests/fs-psql, not modified)
#   2. the LOCAL checks for the exercises the official suite does not assert
# Exits non-zero if either fails.
set -u
export DATABASE_URL="${DATABASE_URL:-postgresql://postgres:postgres@localhost:55432/test_db?sslmode=disable}"
export TEST_DATABASE_URL="$DATABASE_URL"
export PORT="${PORT:-3001}"
export SECRET="${SECRET:-test_secret}"

echo "=== migraciones (Umzug) ==="
if ! node util/migrate-cli.js up; then echo "MIGRATIONS FAILED"; exit 1; fi
echo "MIGRATIONS OK"

echo "=== arranque de la aplicacion ==="
node index.js > app.log 2>&1 &
APP_PID=$!
trap 'kill $APP_PID 2>/dev/null || true' EXIT

READY=0
for i in $(seq 1 40); do
  if node -e "fetch('http://localhost:'+process.env.PORT+'/api/health').then(r=>r.text()).then(t=>process.exit(t.includes('ok')?0:1)).catch(()=>process.exit(1))"; then
    echo "APP READY tras ${i}s"; READY=1; break
  fi
  sleep 1
done
if [ "$READY" != "1" ]; then echo "APP NOT READY"; echo "--- app.log ---"; cat app.log; exit 1; fi

echo ""
echo "=== 1/2 SUITE OFICIAL (ficheros sin modificar) ==="
node --test --test-concurrency=1 tests/api_ch3.test.js tests/api_ch4.test.js
OFFICIAL=$?

echo ""
echo "=== 2/2 COMPROBACIONES LOCALES (lo que la suite oficial no afirma) ==="
node scripts/local-checks.js
LOCAL=$?

echo ""
echo "=== app.log (ultimas 40 lineas) ==="
tail -40 app.log
echo ""
echo "=== RESUMEN ==="
echo "suite oficial exit code: $OFFICIAL"
echo "comprobaciones locales exit code: $LOCAL"
if [ "$OFFICIAL" = "0" ] && [ "$LOCAL" = "0" ]; then
  echo "LOCAL VERIFIER PASSED"
  exit 0
fi
echo "LOCAL VERIFIER FAILED"
exit 1
