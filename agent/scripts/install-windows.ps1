# Instala Storely Print Agent en Windows sin administrador: deja el ejecutable
# en la carpeta del usuario, lo registra para arrancar con la sesion y lo
# levanta ahora mismo.
#
# El arranque lo hace una tarea programada que ejecuta `--supervise`: no abre
# ventanas, sobrevive al cierre de cualquier terminal y reinicia el agente si
# se cae. Si la tarea no se puede registrar (equipos con politicas), se usa un
# lanzador oculto en la carpeta Inicio, tambien en modo supervisor.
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
$Log = Join-Path $AgentDir 'agent.log'
$TaskName = 'Storely Agent'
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

# Windows marca lo descargado: sin esto SmartScreen puede frenar el .exe y el
# agente arranca una vez y no vuelve.
Unblock-File -Path $Source -ErrorAction SilentlyContinue

# Instalar encima de una caja que ya corre no puede funcionar con el .exe
# bloqueado: se detiene la tarea, el supervisor y el agente antes de copiar.
function Stop-StorelyAgent {
    Stop-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
    Get-Process -Name 'storely-agent' -ErrorAction SilentlyContinue |
        Stop-Process -Force -ErrorAction SilentlyContinue

    for ($i = 0; $i -lt 20; $i++) {
        if (-not (Get-Process -Name 'storely-agent' -ErrorAction SilentlyContinue)) {
            return
        }

        Start-Sleep -Milliseconds 250
    }
}

Stop-StorelyAgent

$Copied = $false

for ($i = 0; $i -lt 10; $i++) {
    try {
        Copy-Item -Force $Source $Bin
        $Copied = $true

        break
    } catch {
        Stop-StorelyAgent
        Start-Sleep -Milliseconds 500
    }
}

if (-not $Copied) {
    if ($null -ne $Temp) {
        Remove-Item -Force $Temp -ErrorAction SilentlyContinue
    }

    Write-Error "No se pudo reemplazar $Bin. Cierra el agente y vuelve a ejecutar el instalador."
}

if ($null -ne $Temp) {
    Remove-Item -Force $Temp -ErrorAction SilentlyContinue
}

Unblock-File -Path $Bin -ErrorAction SilentlyContinue

# El origen y el manifiesto se agregan a la configuracion existente: volver a
# correr el instalador habilita las actualizaciones sin generar un token nuevo
# ni perder las impresoras.
if ($Origin -ne '') {
    & $Bin --add-origin $Origin | Out-Null
}

if ($UpdateUrl -ne '') {
    & $Bin --set-update-url $UpdateUrl | Out-Null
}

$InitOutput = & $Bin --init
$Token = ($InitOutput | Select-String '^Token: ' | Select-Object -First 1) -replace '^Token: ', ''

# Puerto configurado (por defecto 9100): lo usan el lanzador oculto y la
# comprobacion final de que el agente responde.
$Port = 9100

if (Test-Path $Config) {
    try {
        $Stored = Get-Content $Config -Raw | ConvertFrom-Json

        if ($Stored.port) {
            $Port = [int]$Stored.port
        }
    } catch {
        # Se usa el puerto por defecto.
    }
}

# Lanzador sin ventana. Una tarea que ejecuta un .exe de consola le abre una
# ventana al usuario y, si la cierra, Windows mata el proceso con 0xC000013A:
# la caja se queda sin impresion hasta el proximo inicio de sesion. WScript
# arranca el supervisor oculto y comprueba /health antes, para no crear un
# segundo agente en cada reintento de la tarea.
$Runner = Join-Path $AgentDir 'start-agent.vbs'
$RunnerBody = @'
' Storely: arranca el agente sin ventana. Con el argumento "open" abre ademas
' la app local cuando el agente ya esta atendiendo.
Option Explicit

Dim exe, port, shell, http, running, tries

exe = "__EXE__"
port = __PORT__

On Error Resume Next

Set http = CreateObject("MSXML2.XMLHTTP")
http.open "GET", "http://127.0.0.1:" & port & "/health", False
http.send
running = (Err.Number = 0 And http.status = 200)
Err.Clear

On Error GoTo 0

Set shell = CreateObject("WScript.Shell")

If Not running Then
    shell.Run Chr(34) & exe & Chr(34) & " --supervise", 0, False

    tries = 0

    Do While tries < 10
        WScript.Sleep 500

        On Error Resume Next

        Set http = CreateObject("MSXML2.XMLHTTP")
        http.open "GET", "http://127.0.0.1:" & port & "/health", False
        http.send
        running = (Err.Number = 0 And http.status = 200)
        Err.Clear

        On Error GoTo 0

        If running Then
            Exit Do
        End If

        tries = tries + 1
    Loop
End If

If WScript.Arguments.Count > 0 Then
    If LCase(WScript.Arguments(0)) = "open" Then
        shell.Run "http://127.0.0.1:" & port & "/", 1, False
    End If
End If
'@

$RunnerBody = $RunnerBody.Replace('__EXE__', $Bin).Replace('__PORT__', [string]$Port)
$RunnerBody = ($RunnerBody -replace "`r?`n", "`r`n")

Set-Content -Path $Runner -Value $RunnerBody -Encoding ASCII

# El host de scripts se puede deshabilitar por politica; en ese caso la tarea
# arranca el .exe directo (vuelve la ventana, pero la caja imprime).
$NoScriptHost = $false

foreach ($Path in @('HKLM:\SOFTWARE\Microsoft\Windows Script Host\Settings', 'HKLM:\SOFTWARE\Policies\Microsoft\Windows Script Host\Settings')) {
    try {
        if ((Get-ItemProperty -Path $Path -Name Enabled -ErrorAction Stop).Enabled -eq 0) {
            $NoScriptHost = $true
        }
    } catch {
        # Sin la clave el host de scripts esta disponible.
    }
}

if ($NoScriptHost) {
    $ActionExec = $Bin
    $ActionArgs = '--supervise'
} else {
    $ActionExec = Join-Path $env:SystemRoot 'System32\wscript.exe'
    $ActionArgs = '"' + $Runner + '"'
}

# El lanzador viejo (.vbs) se elimina: con la tarea programada arrancarian dos
# agentes y uno de los dos se quedaria sin puerto.
Remove-Item -Force $Launcher -ErrorAction SilentlyContinue

$Registered = $false

try {
    $Identity = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name

    $Action = New-ScheduledTaskAction -Execute $ActionExec -Argument $ActionArgs -WorkingDirectory $AgentDir
    $Trigger = New-ScheduledTaskTrigger -AtLogOn -User $Identity
    $Settings = New-ScheduledTaskSettingsSet `
        -AllowStartIfOnBatteries `
        -DontStopIfGoingOnBatteries `
        -StartWhenAvailable `
        -MultipleInstances IgnoreNew `
        -ExecutionTimeLimit ([TimeSpan]::Zero) `
        -RestartCount 999 `
        -RestartInterval (New-TimeSpan -Minutes 1)
    $Principal = New-ScheduledTaskPrincipal -UserId $Identity -LogonType Interactive -RunLevel Limited

    # Arrancar solo al iniciar sesion deja la caja sin impresion hasta el
    # proximo logon cuando el proceso muere (0xC000013A, el codigo que deja una
    # consola cerrada). Ademas del disparador de inicio de sesion, la tarea se
    # reintenta cada minuto: si el agente ya esta vivo el intento se ignora
    # (-MultipleInstances IgnoreNew) y si murio se levanta solo, sin terminal.
    $Repetitions = @([TimeSpan]::MaxValue, (New-TimeSpan -Days 3650))

    foreach ($Duration in $Repetitions) {
        try {
            $Trigger.Repetition = (New-ScheduledTaskTrigger -Once -At (Get-Date) `
                -RepetitionInterval (New-TimeSpan -Minutes 1) `
                -RepetitionDuration $Duration).Repetition

            Register-ScheduledTask -TaskName $TaskName -Action $Action -Trigger $Trigger -Settings $Settings -Principal $Principal -Force | Out-Null
            $Registered = $true

            break
        } catch {
            # Esta version de Windows rechaza esa duracion: se prueba la corta.
        }
    }

    if (-not $Registered) {
        # Sin repeticion sigue siendo mejor que ningun arranque automatico.
        $Trigger.Repetition = $null

        Register-ScheduledTask -TaskName $TaskName -Action $Action -Trigger $Trigger -Settings $Settings -Principal $Principal -Force | Out-Null
        $Registered = $true
    }
} catch {
    Write-Warning "No se pudo registrar la tarea programada: $($_.Exception.Message)"
}

if (-not $Registered) {
    # Respaldo para equipos donde no se pueden crear tareas programadas: el
    # lanzador oculto de la carpeta Inicio, con el mismo modo supervisor.
    $Vbs = 'Set shell = CreateObject("WScript.Shell")' + "`r`n" +
        'shell.Run Chr(34) & "' + $Bin + '" & Chr(34) & " --supervise", 0, False'
    Set-Content -Path $Launcher -Value $Vbs -Encoding ASCII
}

if ($Registered) {
    Start-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
} else {
    Start-Process -FilePath $Bin -ArgumentList '--supervise' -WindowStyle Hidden
}

# Acceso directo en el menu Inicio: si la caja se quedo sin agente lo levanta y
# abre su app local en el navegador. Sin terminal y sin ventanas.
$ShortcutPath = Join-Path ([Environment]::GetFolderPath('Programs')) 'Storely Agente.lnk'

try {
    $Shortcut = (New-Object -ComObject WScript.Shell).CreateShortcut($ShortcutPath)

    if ($NoScriptHost) {
        $Shortcut.TargetPath = "http://127.0.0.1:$Port/"
        $Shortcut.Arguments = ''
    } else {
        $Shortcut.TargetPath = Join-Path $env:SystemRoot 'System32\wscript.exe'
        $Shortcut.Arguments = '"' + $Runner + '" open'
    }

    $Shortcut.WorkingDirectory = $AgentDir
    $Shortcut.IconLocation = "$Bin,0"
    $Shortcut.Description = 'Abrir el agente de impresion de Storely'
    $Shortcut.Save()
} catch {
    Write-Warning "No se pudo crear el acceso directo: $($_.Exception.Message)"
}

$Version = $null
$Ready = $false

for ($i = 0; $i -lt 40; $i++) {
    try {
        $Health = Invoke-RestMethod -Uri "http://127.0.0.1:$Port/health" -TimeoutSec 2

        if ($Health.ok) {
            $Ready = $true
            $Version = $Health.version

            break
        }
    } catch {
        # Todavia arrancando.
    }

    Start-Sleep -Milliseconds 500
}

$AutoStart = if ($Registered) { "tarea programada '$TaskName'" } else { $Launcher }

Write-Host "Agente instalado en: $Bin"
Write-Host "Arranque automatico: $AutoStart"
Write-Host "Acceso directo: $ShortcutPath"
Write-Host "Registro: $Log"
Write-Host "Token: $Token"
Write-Host 'Pega ese token en Storely > Ajustes > Agente e impresoras.'

if ($Ready) {
    Write-Host "Agente respondiendo en http://127.0.0.1:$Port/ (version $Version)."
} else {
    Write-Warning "El agente todavia no responde en http://127.0.0.1:$Port/."

    if (Test-Path $Log) {
        Write-Host 'Ultimas lineas del registro:'
        Get-Content $Log -Tail 15 | ForEach-Object { Write-Host "  $_" }
    }
}
