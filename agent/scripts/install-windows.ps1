# Instala el agente compilado en Windows y lo deja arrancando al iniciar sesion.
# No necesita administrador: usa la carpeta del usuario y la carpeta Inicio.

$ErrorActionPreference = 'Stop'

$AgentDir = Join-Path $env:LOCALAPPDATA 'Storely\agent'
$Bin = Join-Path $AgentDir 'storely-agent.exe'
$Root = Split-Path -Parent $PSScriptRoot
$Source = Join-Path $Root 'dist\storely-agent-windows-x64.exe'
$Startup = [Environment]::GetFolderPath('Startup')
$Launcher = Join-Path $Startup 'Storely Agent.vbs'

if (-not (Test-Path $Source)) {
    Write-Error "Falta el binario $Source. Compilalo primero con: bun run build:windows"
}

New-Item -ItemType Directory -Force -Path $AgentDir | Out-Null
Copy-Item -Force $Source $Bin

$InitOutput = & $Bin --init
$Token = ($InitOutput | Select-String '^Token: ' | Select-Object -First 1) -replace '^Token: ', ''

# VBS deja el agente sin ventana de consola y sin privilegios elevados.
$Vbs = @"
Set shell = CreateObject("WScript.Shell")
shell.Run """$Bin""", 0, False
"@
Set-Content -Path $Launcher -Value $Vbs -Encoding ASCII

$Running = Get-Process -Name 'storely-agent' -ErrorAction SilentlyContinue
if (-not $Running) {
    Start-Process -FilePath $Bin -WindowStyle Hidden
}

Write-Host "Agente instalado en: $Bin"
Write-Host "Arranque automatico: $Launcher"
Write-Host "Token: $Token"
Write-Host "Pega ese token en Storely > Ajustes > Agente e impresoras."