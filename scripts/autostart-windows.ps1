# Hace que Echother DM arranque solo al iniciar sesión en Windows (sin ventana).
# Para quitarlo: Unregister-ScheduledTask -TaskName "Echother DM" -Confirm:$false
$Root = Split-Path -Parent $PSScriptRoot
$Action = New-ScheduledTaskAction -Execute "powershell.exe" `
  -Argument "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$Root\scripts\start.ps1`""
$Trigger = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
$Settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries `
  -RestartCount 999 -RestartInterval (New-TimeSpan -Minutes 1) -ExecutionTimeLimit ([TimeSpan]::Zero)
Register-ScheduledTask -TaskName "Echother DM" -Action $Action -Trigger $Trigger -Settings $Settings -Force | Out-Null
Start-ScheduledTask -TaskName "Echother DM"
Write-Host "Echother DM arrancará solo cada vez que inicies sesión."
