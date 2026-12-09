param(
    [ValidateSet("dev", "start")]
    [string]$Mode = "dev"
)

$ErrorActionPreference = "Stop"
$WorkspaceRoot = $PSScriptRoot

Write-Host "=== School Management System Local Startup ($Mode mode) ===" -ForegroundColor Cyan

# 1. Verify Node.js version
$nodeVer = (node -v).Trim()
if (-not $nodeVer) {
    Write-Error "Node.js not found on PATH."
    exit 1
}
$major = [int](($nodeVer -replace '^v', '').Split('.')[0])
if ($major -lt 20) {
    Write-Error "Node.js >= 20 is required (found $nodeVer). See .nvmrc."
    exit 1
}
Write-Host "Node.js: $nodeVer | npm: $(npm -v)"

# 2. Verify required .env.local files and ensure no remote production DB/API URLs
$envChecks = @(
    (Join-Path $WorkspaceRoot "f12-sm\f12-sm\.env.local"),
    (Join-Path $WorkspaceRoot "f12-sm-utilities-cms-sparkit\f12-sm-utilities-cms-sparkit\.env.local"),
    (Join-Path $WorkspaceRoot "f12-sm-user-cms-sparkit\f12-sm-user-cms-sparkit\.env.local"),
    (Join-Path $WorkspaceRoot "f12-sm-root-cms-sparkit\f12-sm-root-cms-sparkit\.env.local")
)
foreach ($ef in $envChecks) {
    if (-not (Test-Path $ef)) {
        Write-Error "Required local env file missing: $ef"
        exit 1
    }
    $raw = Get-Content $ef -Raw
    if ($raw -match 'mongodb\+srv://') {
        Write-Error "SAFETY ABORT: $ef contains mongodb+srv:// production connection string!"
        exit 1
    }
}

# 3. Verify ports are free before starting
$portsToCheck = @(3010, 3003, 3002, 3000)
foreach ($pt in $portsToCheck) {
    $busy = Get-NetTCPConnection -LocalPort $pt -State Listen -ErrorAction SilentlyContinue
    if ($busy) {
        Write-Error "Port $pt is already in use by PID $($busy[0].OwningProcess). Run .\stop-all.ps1 or free the port first."
        exit 1
    }
}

# 4. Start Datastores (MongoDB + Redis) & Seed
& (Join-Path $WorkspaceRoot "start-datastores.ps1")
if ($LASTEXITCODE -ne 0) { exit 1 }

# 5. Start Backend
& (Join-Path $WorkspaceRoot "start-backend.ps1") -Mode $Mode
if ($LASTEXITCODE -ne 0) { exit 1 }

# 6. Start Remotes first (Utilities CMS & User CMS)
& (Join-Path $WorkspaceRoot "start-utilities-cms.ps1") -Mode $Mode
if ($LASTEXITCODE -ne 0) { exit 1 }

& (Join-Path $WorkspaceRoot "start-user-cms.ps1") -Mode $Mode
if ($LASTEXITCODE -ne 0) { exit 1 }

# 7. Start Main CMS Host after remotes are ready
& (Join-Path $WorkspaceRoot "start-main-cms.ps1") -Mode $Mode
if ($LASTEXITCODE -ne 0) { exit 1 }

Write-Host ""
Write-Host "=== All Local Services Started ===" -ForegroundColor Green
Write-Host "  Main CMS (Host)   : http://localhost:3000"
Write-Host "  User CMS (Remote) : http://localhost:3002"
Write-Host "  Utilities (Remote): http://localhost:3003"
Write-Host "  Backend API       : http://localhost:3010/health"
Write-Host "  MongoDB (Local)   : mongodb://127.0.0.1:27017/f12_sm_local"
Write-Host "  Redis (Local)     : 127.0.0.1:6379"
Write-Host ""
Write-Host "Running automated health check..." -ForegroundColor Cyan
& (Join-Path $WorkspaceRoot "health-check.ps1")
