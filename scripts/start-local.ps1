param([switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot)
$site = 'http://127.0.0.1:5173'

function Wait-Ready($label, $probe, $seconds = 60) {
    Write-Host "Waiting for $label..."
    $deadline = (Get-Date).AddSeconds($seconds)
    do {
        if (& $probe) { return }
        Start-Sleep -Seconds 2
    } while ((Get-Date) -lt $deadline)
    throw "$label timed out. Check the service terminal for errors."
}

function Healthy($url) {
    try {
        $response = Invoke-RestMethod -Uri "$url/health" -TimeoutSec 3
        return $response.status -eq 'healthy' -and $response.db -eq 'connected'
    } catch { return $false }
}

function Start-App($folder, $command, $port) {
    if (Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue) {
        throw "Port $port is busy but the app didn't respond. Close the old $folder terminal and retry."
    }
    Start-Process cmd.exe -WorkingDirectory (Resolve-Path $folder).Path -ArgumentList "/k $command"
}

foreach ($folder in 'backend','frontend') {
    if (!(Test-Path "$folder/node_modules")) {
        npm.cmd --prefix $folder install
        if ($LASTEXITCODE) { throw "Dependency installation failed in $folder." }
    }
}
docker info --format '{{.ServerVersion}}' 2>$null
if ($LASTEXITCODE) {
    Start-Process "$env:ProgramFiles\Docker\Docker\Docker Desktop.exe"
    Wait-Ready 'Docker Desktop' {
        docker info --format '{{.ServerVersion}}' 2>$null | Out-Null
        $LASTEXITCODE -eq 0
    } 120
}
docker start elabs-postgres
if ($LASTEXITCODE) { throw 'Could not start the existing elabs-postgres container.' }
Wait-Ready 'PostgreSQL' {
    docker exec elabs-postgres pg_isready -U elabs_user -d elabs_registration_db | Out-Null
    $LASTEXITCODE -eq 0
}
if (!(Healthy 'http://127.0.0.1:5000')) {
    Start-App backend 'npm.cmd start' 5000
    Wait-Ready 'Backend and database' { Healthy 'http://127.0.0.1:5000' }
}
if (!(Healthy $site)) {
    Start-App frontend 'npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort' 5173
    Wait-Ready 'Frontend and API proxy' { Healthy $site }
}
$page = Invoke-WebRequest -UseBasicParsing -Uri $site -TimeoutSec 10
if ($page.Content -notmatch '/@vite/client') { throw 'Unexpected page on port 5173.' }
Write-Host "ELabs ready at $site"
if (!$NoBrowser) { Start-Process $site }
