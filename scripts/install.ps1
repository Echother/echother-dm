# Instala Echother DM en Windows: descarga PocketBase y crea tu usuario administrador.
# Uso: powershell -ExecutionPolicy Bypass -File scripts\install.ps1 -Email tu@correo.com -Password "una-clave-larga"
param(
  [Parameter(Mandatory = $true)][string]$Email,
  [Parameter(Mandatory = $true)][string]$Password
)
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$PbVersion = "0.40.6"
$Arch = if ($env:PROCESSOR_ARCHITECTURE -eq "ARM64") { "arm64" } else { "amd64" }
$Bin = Join-Path $Root "bin"
$Exe = Join-Path $Bin "pocketbase.exe"

if (-not (Test-Path $Exe)) {
  New-Item -ItemType Directory -Force -Path $Bin | Out-Null
  $Zip = Join-Path $env:TEMP "pocketbase.zip"
  $Url = "https://github.com/pocketbase/pocketbase/releases/download/v$PbVersion/pocketbase_${PbVersion}_windows_$Arch.zip"
  Write-Host "Descargando PocketBase $PbVersion..."
  Invoke-WebRequest -Uri $Url -OutFile $Zip
  Expand-Archive -Path $Zip -DestinationPath $Bin -Force
  Remove-Item $Zip
}

if ($Password.Length -lt 10) { throw "La contraseña debe tener al menos 10 caracteres." }
& $Exe superuser upsert $Email $Password --dir="$Root\pb_data" --migrationsDir="$Root\pb_migrations" --hooksDir="$Root\pb_hooks"
Write-Host "Listo. Arranca con: powershell -ExecutionPolicy Bypass -File scripts\start.ps1"
