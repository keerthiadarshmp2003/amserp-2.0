$WorkspaceRoot = $PSScriptRoot
$results = @()

function Check-Tcp {
    param([string]$Service, [int]$Port, [string]$Repair)
    try {
        $client = New-Object System.Net.Sockets.TcpClient
        $iar = $client.BeginConnect("127.0.0.1", $Port, $null, $null)
        $ok = $iar.AsyncWaitHandle.WaitOne(1000, $false) -and $client.Connected
        $client.Close()
        if ($ok) {
            return [PSCustomObject]@{ Service = $Service; Port = $Port; Status = "UP"; ErrorDetails = "-"; SuggestedRepair = "-" }
        }
        return [PSCustomObject]@{ Service = $Service; Port = $Port; Status = "DOWN"; ErrorDetails = "TCP port $Port not listening"; SuggestedRepair = $Repair }
    } catch {
        return [PSCustomObject]@{ Service = $Service; Port = $Port; Status = "DOWN"; ErrorDetails = $_.Exception.Message; SuggestedRepair = $Repair }
    }
}

function Check-Http {
    param([string]$Service, [int]$Port, [string]$Url, [string]$Repair, [scriptblock]$Validator = $null)
    try {
        $resp = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 5
        if ($resp.StatusCode -ge 200 -and $resp.StatusCode -lt 400) {
            if ($Validator) {
                $msg = & $Validator $resp
                if ($msg) {
                    return [PSCustomObject]@{ Service = $Service; Port = $Port; Status = "DEGRADED"; ErrorDetails = $msg; SuggestedRepair = $Repair }
                }
            }
            return [PSCustomObject]@{ Service = $Service; Port = $Port; Status = "UP"; ErrorDetails = "-"; SuggestedRepair = "-" }
        }
        return [PSCustomObject]@{ Service = $Service; Port = $Port; Status = "DOWN"; ErrorDetails = "HTTP $($resp.StatusCode)"; SuggestedRepair = $Repair }
    } catch {
        return [PSCustomObject]@{ Service = $Service; Port = $Port; Status = "DOWN"; ErrorDetails = $_.Exception.Message; SuggestedRepair = $Repair }
    }
}

$results += Check-Tcp -Service "Local MongoDB" -Port 27017 -Repair "Run .\start-datastores.ps1"
$results += Check-Tcp -Service "Local Redis" -Port 6379 -Repair "Run .\start-datastores.ps1"

$results += Check-Http -Service "Backend API (/health)" -Port 3010 -Url "http://127.0.0.1:3010/health" `
    -Repair "Run .\start-backend.ps1 and check .local-logs\backend.err.log" `
    -Validator {
        param($resp)
        $j = $resp.Content | ConvertFrom-Json
        if ($j.dbState -ne 1) { return "MongoDB not connected (dbState=$($j.dbState))" }
        if ($j.localEnv -ne $true) { return "IS_LOCAL_ENVIRONMENT is not true!" }
        return $null
    }

$results += Check-Http -Service "Utilities CMS (Page)" -Port 3003 -Url "http://127.0.0.1:3003/" -Repair "Run .\start-utilities-cms.ps1"
$results += Check-Http -Service "Utilities RemoteEntry (MF 2.0)" -Port 3003 -Url "http://127.0.0.1:3003/mf/remoteEntry.js" -Repair "Run npm run build:mf in utilities-cms"
$results += Check-Http -Service "User CMS (/auth/login)" -Port 3002 -Url "http://127.0.0.1:3002/auth/login" -Repair "Run .\start-user-cms.ps1"
$results += Check-Http -Service "User RemoteEntry (MF 2.0)" -Port 3002 -Url "http://127.0.0.1:3002/mf/remoteEntry.js" -Repair "Run npm run build:mf in user-cms"
$results += Check-Http -Service "Main CMS (/auth/login)" -Port 3000 -Url "http://127.0.0.1:3000/auth/login" -Repair "Run .\start-main-cms.ps1"
$results += Check-Http -Service "Main CMS NextAuth CSRF" -Port 3000 -Url "http://127.0.0.1:3000/api/auth/csrf" -Repair "Check NEXTAUTH_URL and NEXTAUTH_SECRET in root-cms\.env.local"

$results | Format-Table -AutoSize

$failed = $results | Where-Object { $_.Status -ne "UP" }
if ($failed) {
    Write-Host "Health check detected $($failed.Count) failing/degraded check(s)." -ForegroundColor Red
    exit 1
} else {
    Write-Host "All local services are UP and healthy (100% isolated from AWS production)." -ForegroundColor Green
    exit 0
}
