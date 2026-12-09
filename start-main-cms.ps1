param(
    [ValidateSet("dev", "start")]
    [string]$Mode = "dev"
)

$ErrorActionPreference = "Stop"
$WorkspaceRoot = $PSScriptRoot
$AppDir = Join-Path $WorkspaceRoot "f12-sm-root-cms-sparkit\f12-sm-root-cms-sparkit"
$LogDir = Join-Path $WorkspaceRoot ".local-logs"
$PidFile = Join-Path $WorkspaceRoot ".local-pids.json"
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null

if (-not (Test-Path (Join-Path $AppDir ".env.local"))) {
    Write-Error "Missing $AppDir\.env.local"
    exit 1
}

$port = 3000
$conn = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
if ($conn) {
    Write-Error "Port $port is already occupied (PID $($conn[0].OwningProcess))."
    exit 1
}

$nextBin = "node_modules\next\dist\bin\next"
$outLog = Join-Path $LogDir "main-cms.out.log"
$errLog = Join-Path $LogDir "main-cms.err.log"
$launcher = Join-Path $WorkspaceRoot "local-services\spawn-hidden.ps1"

$spawnedPid = [int](& $launcher -WorkingDirectory $AppDir -OutLog $outLog -ErrLog $errLog -FilePath "node" $nextBin $Mode "-p" "$port" | Select-Object -Last 1)
$proc = Get-Process -Id $spawnedPid -ErrorAction SilentlyContinue

$data = @{}
if (Test-Path $PidFile) {
    try {
        $raw = Get-Content $PidFile -Raw | ConvertFrom-Json
        foreach ($p in $raw.PSObject.Properties) { $data[$p.Name] = $p.Value }
    } catch {}
}
$data["main-cms"] = @{ pid = $spawnedPid; port = $port; startedAt = (Get-Date).ToString("o") }
$data | ConvertTo-Json -Depth 4 | Set-Content $PidFile -Encoding UTF8

$deadline = (Get-Date).AddSeconds(90)
$ready = $false
while ((Get-Date) -lt $deadline) {
    $proc = Get-Process -Id $spawnedPid -ErrorAction SilentlyContinue
    if (-not $proc -or $proc.HasExited) {
        Write-Error "[start-main-cms] Exited prematurely. See $errLog"
        exit 1
    }
    try {
        $r = Invoke-WebRequest -Uri "http://127.0.0.1:$port/auth/login" -UseBasicParsing -TimeoutSec 20
        if ($r.StatusCode -eq 200) {
            $ready = $true
            break
        }
    } catch {}
    Start-Sleep -Milliseconds 1000
}

if (-not $ready) {
    Write-Error "[start-main-cms] Timed out waiting for http://localhost:$port/auth/login. See $errLog"
    exit 1
}

Write-Host "[start-main-cms] Main CMS Host running at http://localhost:$port (PID $spawnedPid)" -ForegroundColor Green
