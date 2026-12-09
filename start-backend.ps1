param(
    [ValidateSet("dev", "start")]
    [string]$Mode = "start"
)

$ErrorActionPreference = "Stop"
$WorkspaceRoot = $PSScriptRoot
$BackendDir = Join-Path $WorkspaceRoot "f12-sm\f12-sm"
$LogDir = Join-Path $WorkspaceRoot ".local-logs"
$PidFile = Join-Path $WorkspaceRoot ".local-pids.json"
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null

if (-not (Test-Path (Join-Path $BackendDir ".env.local"))) {
    Write-Error "Missing $BackendDir\.env.local. Refusing to start without local config."
    exit 1
}

$port = 3010
$conn = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
if ($conn) {
    Write-Error "Port $port is already occupied (PID $($conn[0].OwningProcess)). Stop existing process or run stop-all.ps1."
    exit 1
}

$outLog = Join-Path $LogDir "backend.out.log"
$errLog = Join-Path $LogDir "backend.err.log"
$launcher = Join-Path $WorkspaceRoot "local-services\spawn-hidden.ps1"
$entryArgs = if ($Mode -eq "dev") { @("node_modules\nodemon\bin\nodemon.js", "app.js") } else { @("app.js") }

$spawnedPid = [int](& $launcher -WorkingDirectory $BackendDir -OutLog $outLog -ErrLog $errLog -FilePath "node" @entryArgs | Select-Object -Last 1)
$proc = Get-Process -Id $spawnedPid -ErrorAction SilentlyContinue

$data = @{}
if (Test-Path $PidFile) {
    try {
        $raw = Get-Content $PidFile -Raw | ConvertFrom-Json
        foreach ($p in $raw.PSObject.Properties) { $data[$p.Name] = $p.Value }
    } catch {}
}
$data["backend"] = @{ pid = $spawnedPid; port = $port; startedAt = (Get-Date).ToString("o") }
$data | ConvertTo-Json -Depth 4 | Set-Content $PidFile -Encoding UTF8

$deadline = (Get-Date).AddSeconds(30)
$ready = $false
while ((Get-Date) -lt $deadline) {
    $proc = Get-Process -Id $spawnedPid -ErrorAction SilentlyContinue
    if (-not $proc -or $proc.HasExited) {
        Write-Error "[start-backend] Exited prematurely. See $errLog"
        exit 1
    }
    try {
        $resp = Invoke-RestMethod -Uri "http://127.0.0.1:$port/health" -TimeoutSec 2
        if ($resp.status -eq "ok" -and $resp.dbState -eq 1) {
            $ready = $true
            break
        }
    } catch {}
    Start-Sleep -Milliseconds 500
}

if (-not $ready) {
    Write-Error "[start-backend] Timed out waiting for http://localhost:$port/health (dbState=1). See $outLog and $errLog"
    exit 1
}

Write-Host "[start-backend] Backend running at http://localhost:$port (PID $spawnedPid)" -ForegroundColor Green
