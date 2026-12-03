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

    # Una descarga que falla no puede dejar la caja sin nada: si ya hay un
    # binario instalado se arranca ese y el instalador sigue hasta el final,
    # que es donde se explica el estado real del agente.
    try {
        Invoke-WebRequest -UseBasicParsing -Uri $BinaryUrl -OutFile $Temp
        $Source = $Temp
    } catch {
        Remove-Item -Force $Temp -ErrorAction SilentlyContinue
        $Temp = $null

        if (-not (Test-Path $Bin)) {
            throw "No se pudo descargar el agente: $($_.Exception.Message)"
        }

        Write-Warning "No se pudo descargar la version nueva ($($_.Exception.Message)). Se arranca la que ya esta instalada."
        $Source = $Bin
    }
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

# Sin descarga nueva se reinstala lo que ya esta en su sitio, y el archivo no
# se puede copiar sobre si mismo.
if ($Source -eq $Bin) {
    $Copied = $true
}

for ($i = 0; ($i -lt 10) -and (-not $Copied); $i++) {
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
$InstalledVersion = ($InitOutput | Select-String '^Storely print agent ' | Select-Object -First 1) -replace '^Storely print agent ', ''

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

# El lanzador viejo (.vbs) se reemplaza: el anterior arrancaba el agente sin
# mirar si ya estaba vivo y, junto a la tarea, dejaba dos procesos peleando por
# el puerto. El nuevo se escribe mas abajo con la comprobacion de /health.
Remove-Item -Force $Launcher -ErrorAction SilentlyContinue

$Registered = $false
$LastRegisterError = $null

try {
    $Identity = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name

    $Action = New-ScheduledTaskAction -Execute $ActionExec -Argument $ActionArgs -WorkingDirectory $AgentDir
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
    $Repetitions = @([TimeSpan]::MaxValue, (New-TimeSpan -Days 3650), (New-TimeSpan -Days 1))

    foreach ($Duration in $Repetitions) {
        try {
            # Un disparador nuevo por intento: reutilizar el objeto deja la
            # repeticion del intento anterior pegada si la llamada falla.
            $RepeatTrigger = New-ScheduledTaskTrigger -AtLogOn -User $Identity
            $RepeatTrigger.Repetition = (New-ScheduledTaskTrigger -Once -At (Get-Date) `
                -RepetitionInterval (New-TimeSpan -Minutes 1) `
                -RepetitionDuration $Duration).Repetition

            Register-ScheduledTask -TaskName $TaskName -Action $Action -Trigger $RepeatTrigger -Settings $Settings -Principal $Principal -Force -ErrorAction Stop | Out-Null
            $Registered = $true

            break
        } catch {
            # Esta version de Windows rechaza esa duracion: se prueba la corta.
            $LastRegisterError = $_.Exception.Message
        }
    }

    if (-not $Registered) {
        # Sin repeticion sigue siendo mejor que ningun arranque automatico: el
        # supervisor ya reinicia al agente y el lanzador de la carpeta Inicio
        # cubre el proximo inicio de sesion. Se registra con un disparador
        # nuevo porque asignar $null a Repetition falla, y ese error dejaba la
        # tarea vieja intacta: la del .exe de consola que abre ventana.
        try {
            Register-ScheduledTask -TaskName $TaskName -Action $Action `
                -Trigger (New-ScheduledTaskTrigger -AtLogOn -User $Identity) `
                -Settings $Settings -Principal $Principal -Force -ErrorAction Stop | Out-Null
            $Registered = $true
        } catch {
            $LastRegisterError = $_.Exception.Message
        }
    }
} catch {
    $LastRegisterError = $_.Exception.Message
}

if (-not $Registered) {
    Write-Warning "No se pudo registrar la tarea programada: $LastRegisterError"
}

# Lo que quedo guardado, no lo que creiamos: si la tarea sigue siendo la vieja
# (el .exe de consola) hay que decirlo, porque el usuario puede cerrar esa
# ventana y Windows mata al agente con 0xC000013A.
if ($Registered) {
    try {
        $StoredTask = Get-ScheduledTask -TaskName $TaskName -ErrorAction Stop
        $StoredExec = [string]$StoredTask.Actions[0].Execute
        $StoredArgs = [string]$StoredTask.Actions[0].Arguments

        if (($StoredExec -ne $ActionExec) -or ($StoredArgs -ne $ActionArgs)) {
            Write-Warning "La tarea quedo con otra accion: $StoredExec $StoredArgs"
            $Registered = $false
        }
    } catch {
        Write-Warning "No se pudo leer la tarea registrada: $($_.Exception.Message)"
    }
}

# Segundo cinturon en la carpeta Inicio, con el mismo lanzador oculto: si la
# tarea programada no arranca (politicas del equipo, un estado raro del
# programador de tareas) el agente se levanta igual al iniciar sesion, y si ya
# esta vivo el lanzador mira /health y no hace nada. Sin host de scripts no hay
# respaldo posible: la tarea es lo unico que puede arrancarlo.
if (-not $NoScriptHost) {
    Copy-Item -Force $Runner $Launcher -ErrorAction SilentlyContinue
}

if ($Registered) {
    try {
        Start-ScheduledTask -TaskName $TaskName -ErrorAction Stop
    } catch {
        Write-Warning "No se pudo iniciar la tarea programada: $($_.Exception.Message)"
    }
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

function Get-AgentHealth {
    try {
        $Result = Invoke-RestMethod -Uri "http://127.0.0.1:$Port/health" -TimeoutSec 2

        if ($Result.ok) {
            return $Result
        }
    } catch {
        # Todavia arrancando.
    }

    return $null
}

function Wait-Agent([int]$Tries) {
    for ($i = 0; $i -lt $Tries; $i++) {
        $Result = Get-AgentHealth

        if ($null -ne $Result) {
            return $Result
        }

        Start-Sleep -Milliseconds 500
    }

    return $null
}

$Health = Wait-Agent 40

# La tarea puede quedar en Ready sin arrancar nada (politicas del equipo, un
# estado raro del programador o un lanzador viejo). Antes de rendirse se prueba
# el mismo lanzador a mano y, como ultimo recurso, el binario directo: lo
# primero es que la caja vuelva a imprimir, y el aviso final dice que fallo.
if (($null -eq $Health) -and (-not $NoScriptHost)) {
    Write-Host 'La tarea no levanto el agente; probando el lanzador oculto...'

    try {
        Start-Process -FilePath (Join-Path $env:SystemRoot 'System32\wscript.exe') `
            -ArgumentList ('"' + $Runner + '"') -WindowStyle Hidden -ErrorAction Stop
    } catch {
        Write-Warning "No se pudo ejecutar el lanzador oculto: $($_.Exception.Message)"
    }

    $Health = Wait-Agent 30
}

if ($null -eq $Health) {
    Write-Host 'El lanzador oculto tampoco respondio; arrancando el binario directo...'

    try {
        Start-Process -FilePath $Bin -ArgumentList '--supervise' -WindowStyle Hidden -ErrorAction Stop
    } catch {
        Write-Warning "No se pudo arrancar el binario: $($_.Exception.Message)"
    }

    $Health = Wait-Agent 30
}

$AutoStart = if ($Registered -and $NoScriptHost) {
    "tarea programada '$TaskName'"
} elseif ($Registered) {
    "tarea programada '$TaskName' y lanzador de inicio"
} else {
    $Launcher
}
$ShownVersion = if ($InstalledVersion) { $InstalledVersion } else { '(no declarada)' }

$LaunchMode = if ($NoScriptHost) {
    'NO · el Windows Script Host esta deshabilitado: la tarea ejecuta el .exe de consola y abre ventana'
} else {
    'si · wscript + start-agent.vbs'
}

Write-Host "Agente instalado en: $Bin"
Write-Host "Version instalada: $ShownVersion"
Write-Host "Arranque automatico: $AutoStart"
Write-Host "Arranque sin ventana: $LaunchMode"

if ($NoScriptHost) {
    Write-Warning 'El Windows Script Host esta deshabilitado (HKLM\SOFTWARE\Microsoft\Windows Script Host\Settings\Enabled = 0). Por eso el arranque abre una ventana de consola; si se cierra, Windows mata al agente con 0xC000013A. Un administrador puede volver a habilitarlo y despues ejecutar otra vez este instalador.'
}
Write-Host "Acceso directo: $ShortcutPath"
Write-Host "Registro: $Log"
Write-Host "Token: $Token"
Write-Host 'Pega ese token en Storely > Ajustes > Agente e impresoras.'

if ($null -ne $Health) {
    Write-Host "Agente respondiendo en http://127.0.0.1:$Port/ (version $($Health.version))."
} else {
    Write-Warning "El agente no responde en http://127.0.0.1:$Port/."

    # Sin estos datos la caja se ve "en rojo" y no hay por donde empezar.
    # `LastTaskResult` solo existe en Get-ScheduledTaskInfo: pedirlo con
    # Get-ScheduledTask devuelve vacio y parece que la tarea nunca corrio.
    try {
        $Task = Get-ScheduledTask -TaskName $TaskName -ErrorAction Stop
        $Info = Get-ScheduledTaskInfo -TaskName $TaskName

        Write-Host "Tarea: $($Task.State) · ultimo inicio $($Info.LastRunTime) · resultado $($Info.LastTaskResult)"
        Write-Host "Accion: $($Task.Actions[0].Execute) $($Task.Actions[0].Arguments)"
    } catch {
        Write-Host "Sin tarea registrada: $($_.Exception.Message)"
    }

    if (Test-Path $Runner) {
        Write-Host "Lanzador oculto: $Runner"
    } else {
        Write-Warning "Falta el lanzador oculto en $Runner."
    }

    if (Test-Path $Log) {
        Write-Host 'Ultimas lineas del registro:'
        Get-Content $Log -Tail 20 | ForEach-Object { Write-Host "  $_" }
    } else {
        Write-Warning "No hay registro en ${Log}: el agente no llego a escribir nada."
    }

    Write-Host 'Para ver el error en pantalla, ejecuta:'
    Write-Host "  & `"$Bin`" --supervise"
}
