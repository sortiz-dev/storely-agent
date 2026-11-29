# Instala Storely Print Agent en Windows sin administrador: deja el ejecutable
# en la carpeta del usuario y un lanzador oculto en la carpeta Inicio.
#
# El binario se descarga desde el panel con -BinaryUrl o se toma de una ruta
# local con -BinaryFile.

param(
    [string]$BinaryUrl = '',
    [string]$BinaryFile = '',
    [string]$Origin = '',
    [string]$UpdateUrl = ''
)

$ErrorActionPreference = 'Stop'

$AgentDir = Join-Path $env:APPDATA 'Storely\agent'
$Bin = Join-Path $AgentDir 'storely-agent.exe'
$Config = Join-Path $AgentDir 'storely-agent.json'
$Startup = [Environment]::GetFolderPath('Startup')
$Launcher = Join-Path $Startup 'Storely Agent.vbs'

New-Item -ItemType Directory -Force -Path $AgentDir | Out-Null

$Temp = $null

if ($BinaryFile -ne '') {
    $Source = $BinaryFile
} elseif ($BinaryUrl -ne '') {
    $Temp = Join-Path $env:TEMP ("storely-agent-{0}.exe" -f [guid]::NewGuid().ToString('N'))
    Write-Host 'Descargando el agente de Storely...'
    Invoke-WebRequest -UseBasicParsing -Uri $BinaryUrl -OutFile $Temp
    $Source = $Temp
} else {
    $Root = Split-Path -Parent $PSScriptRoot
    $Source = Join-Path $Root 'dist\storely-agent-windows-x64.exe'
}

if (-not (Test-Path $Source)) {
    Write-Error 'No encontramos el binario del agente. Abre Storely > Ajustes > Agente e impresoras y usa el comando de instalacion.'
}

try {
    Copy-Item -Force $Source $Bin
} finally {
    if ($null -ne $Temp) {
        Remove-Item -Force $Temp -ErrorAction SilentlyContinue
    }
}

# La primera ejecucion genera el token; el origen y la actualizacion quedan
# guardados para que el navegador de la caja pueda hablar con el agente.
if (-not (Test-Path $Config)) {
    $Settings = @{}

    if ($Origin -ne '') {
        $Settings.origins = @($Origin)
    }

    if ($UpdateUrl -ne '') {
        $Settings.update_url = $UpdateUrl
        $Settings.auto_update = $true
    }

    $Json = $Settings | ConvertTo-Json -Depth 4
    [System.IO.File]::WriteAllText($Config, $Json, (New-Object System.Text.UTF8Encoding($false)))
}

$InitOutput = & $Bin --init
$Token = ($InitOutput | Select-String '^Token: ' | Select-Object -First 1) -replace '^Token: ', ''

# VBS deja el agente sin ventana de consola y sin privilegios elevados.
$Vbs = @"
Set shell = CreateObject("WScript.Shell")
shell.Run """"$Bin"""", 0, False
"@
Set-Content -Path $Launcher -Value $Vbs -Encoding ASCII

$Running = Get-Process -Name 'storely-agent' -ErrorAction SilentlyContinue
if (-not $Running) {
    Start-Process -FilePath $Bin -WindowStyle Hidden
}

Write-Host "Agente instalado en: $Bin"
Write-Host "Arranque automatico: $Launcher"
Write-Host "Token: $Token"
Write-Host 'Pega ese token en Storely > Ajustes > Agente e impresoras.'