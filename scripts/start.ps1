# Arranca Echother DM en http://127.0.0.1:8090
$Root = Split-Path -Parent $PSScriptRoot
& "$Root\bin\pocketbase.exe" serve --http=127.0.0.1:8090 `
  --dir="$Root\pb_data" --migrationsDir="$Root\pb_migrations" `
  --hooksDir="$Root\pb_hooks" --publicDir="$Root\pb_public"
