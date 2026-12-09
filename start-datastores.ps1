param(
    [switch]$SkipSeed
)

$ErrorActionPreference = "Stop"
$WorkspaceRoot = $PSScriptRoot
$LogDir = Join-Path $WorkspaceRoot ".local-logs"
$PidFile = Join-Path $WorkspaceRoot ".local-pids.json"
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null

function Test-PortOpen {
    param([int]$Port)
    try {
        $client = New-Object System.Net.Sockets.TcpClient
        $iar = $client.BeginConnect("127.0.0.1", $Port, $null, $null)
        $wait = $iar.AsyncWaitHandle.WaitOne(500, $false)
        if ($wait -and $client.Connected) {
            $client.EndConnect($iar)
            $client.Close()
            return $true
        }
        $client.Close()
        return $false
    } catch {
        return $false
    }
}

function Save-TrackedPid {
    param([string]$Name, [int]$ProcessId, [int]$Port)
    $data = @{}
    if (Test-Path $PidFile) {
        try {
            $raw = Get-Content $PidFile -Raw | ConvertFrom-Json
            foreach ($p in $raw.PSObject.Properties) { $data[$p.Name] = $p.Value }
        } catch {}
    }
    $data[$Name] = @{ pid = $ProcessId; port = $Port; startedAt = (Get-Date).ToString("o") }
    $data | ConvertTo-Json -Depth 4 | Set-Content $PidFile -Encoding UTF8
}

if ((Test-PortOpen 27017) -or (Test-PortOpen 6379)) {
    Write-Host "[start-datastores] Port 27017 or 6379 is already in use. Skipping datastore launch." -ForegroundColor Yellow
    exit 0
}

$outLog = Join-Path $LogDir "datastores.out.log"
$errLog = Join-Path $LogDir "datastores.err.log"
$launcher = Join-Path $WorkspaceRoot "local-services\spawn-hidden.ps1"
$dsDir = Join-Path $WorkspaceRoot "local-services"

$spawnedPid = [int](& $launcher -WorkingDirectory $dsDir -OutLog $outLog -ErrLog $errLog -FilePath "node" "start-datastores.js" | Select-Object -Last 1)

Save-TrackedPid -Name "datastores" -ProcessId $spawnedPid -Port 27017

$deadline = (Get-Date).AddSeconds(40)
while ((Get-Date) -lt $deadline) {
    $proc = Get-Process -Id $spawnedPid -ErrorAction SilentlyContinue
    if (-not $proc -or $proc.HasExited) {
        Write-Error "[start-datastores] Exited prematurely. See $errLog"
        exit 1
    }
    if ((Test-PortOpen 27017) -and (Test-PortOpen 6379)) {
        break
    }
    Start-Sleep -Milliseconds 500
}

if (-not ((Test-PortOpen 27017) -and (Test-PortOpen 6379))) {
    Write-Error "[start-datastores] Timed out waiting for MongoDB (:27017) and Redis (:6379)."
    exit 1
}

Write-Host "[start-datastores] MongoDB (:27017) and Redis (:6379) ready (PID $spawnedPid)." -ForegroundColor Green

if (-not $SkipSeed) {
    Push-Location (Join-Path $WorkspaceRoot "local-services")
    node seed-local-db.js
    if ($LASTEXITCODE -ne 0) {
        Pop-Location
        Write-Error "[start-datastores] Local database seed failed."
        exit 1
    }
    Pop-Location
}
