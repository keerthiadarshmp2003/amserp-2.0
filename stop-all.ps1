$WorkspaceRoot = $PSScriptRoot
$PidFile = Join-Path $WorkspaceRoot ".local-pids.json"

if (-not (Test-Path $PidFile)) {
    Write-Host "[stop-all] No tracked local service PIDs found ($PidFile)." -ForegroundColor Yellow
    exit 0
}

$raw = Get-Content $PidFile -Raw | ConvertFrom-Json
$order = @("main-cms", "user-cms", "utilities-cms", "backend", "datastores")

foreach ($name in $order) {
    $entry = $raw.$name
    if ($entry -and $entry.pid) {
        $targetPid = [int]$entry.pid
        $proc = Get-Process -Id $targetPid -ErrorAction SilentlyContinue
        if ($proc) {
            try {
                # Terminate the entire process tree rooted at this tracked local PID (covers Next start-server, mongod, memurai)
                & taskkill /PID $targetPid /T /F 2>$null | Out-Null
                Write-Host "[stop-all] Stopped $name (PID $targetPid)" -ForegroundColor Green
            } catch {
                Write-Warning "[stop-all] Could not stop $name (PID $targetPid): $_"
            }
        } else {
            Write-Host "[stop-all] $name (PID $targetPid) already stopped."
        }
    }
}

Remove-Item $PidFile -Force -ErrorAction SilentlyContinue
Write-Host "[stop-all] Done. Unrelated processes were untouched." -ForegroundColor Cyan
