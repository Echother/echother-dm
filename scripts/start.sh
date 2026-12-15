#!/usr/bin/env bash
# Arranca Echother DM. Por defecto en http://127.0.0.1:8090
# En un VPS con dominio propio: ./scripts/start.sh tu-dominio.com  (HTTPS automático)
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ARGS=(--dir="$ROOT/pb_data" --migrationsDir="$ROOT/pb_migrations" --hooksDir="$ROOT/pb_hooks" --publicDir="$ROOT/pb_public")
if [ -n "${1:-}" ]; then
  exec "$ROOT/bin/pocketbase" serve "$1" "${ARGS[@]}"
else
  exec "$ROOT/bin/pocketbase" serve --http=127.0.0.1:8090 "${ARGS[@]}"
fi
