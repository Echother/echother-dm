#!/usr/bin/env bash
# Hace que Echother DM arranque solo al iniciar sesión en Mac.
# Para quitarlo: launchctl unload ~/Library/LaunchAgents/com.echother.dm.plist && rm ~/Library/LaunchAgents/com.echother.dm.plist
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PLIST="$HOME/Library/LaunchAgents/com.echother.dm.plist"
mkdir -p "$HOME/Library/LaunchAgents"
cat > "$PLIST" <<PL
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>com.echother.dm</string>
  <key>ProgramArguments</key><array><string>/bin/bash</string><string>$ROOT/scripts/start.sh</string></array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>StandardOutPath</key><string>$ROOT/pb_data/echother-dm.log</string>
  <key>StandardErrorPath</key><string>$ROOT/pb_data/echother-dm.log</string>
</dict></plist>
PL
launchctl unload "$PLIST" 2>/dev/null || true
launchctl load "$PLIST"
echo "Echother DM arrancará solo cada vez que inicies sesión."
