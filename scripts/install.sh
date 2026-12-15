#!/usr/bin/env bash
# Instala Echother DM en Mac o Linux: descarga PocketBase y crea tu usuario administrador.
# Uso: ./scripts/install.sh tu@correo.com "una-clave-larga"
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PB_VERSION="0.40.6"
EMAIL="${1:?Falta el correo}"
PASSWORD="${2:?Falta la contraseña}"
case "$(uname -s)" in Darwin) OS=darwin ;; Linux) OS=linux ;; *) echo "Sistema no soportado"; exit 1 ;; esac
case "$(uname -m)" in arm64|aarch64) ARCH=arm64 ;; *) ARCH=amd64 ;; esac

if [ ! -x "$ROOT/bin/pocketbase" ]; then
  mkdir -p "$ROOT/bin"
  echo "Descargando PocketBase $PB_VERSION..."
  curl -fsSL -o /tmp/pocketbase.zip \
    "https://github.com/pocketbase/pocketbase/releases/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_${OS}_${ARCH}.zip"
  unzip -oq /tmp/pocketbase.zip -d "$ROOT/bin"
  rm /tmp/pocketbase.zip
  chmod +x "$ROOT/bin/pocketbase"
fi

if [ "${#PASSWORD}" -lt 10 ]; then echo "La contraseña debe tener al menos 10 caracteres."; exit 1; fi
"$ROOT/bin/pocketbase" superuser upsert "$EMAIL" "$PASSWORD" \
  --dir="$ROOT/pb_data" --migrationsDir="$ROOT/pb_migrations" --hooksDir="$ROOT/pb_hooks"
echo "Listo. Arranca con: ./scripts/start.sh"
