@echo off
setlocal
cd /d "%~dp0"
if not exist .env.docker powershell.exe -NoProfile -Command "@(('ELABS_DB_PASSWORD='+[guid]::NewGuid().ToString('N')),('ELABS_JWT_SECRET='+[guid]::NewGuid().ToString('N'))) | Out-File -Encoding ascii -NoClobber .env.docker"
set "overrideFile="
findstr /B "EXISTING_DB_PASSWORD=" .env.docker >nul && (
  docker start elabs-postgres || exit /b 1
  findstr /B "ELABS_EXISTING_NETWORK=" .env.docker >nul || (
    for /f "delims=" %%n in ('docker inspect --format "{{range $k, $v := .NetworkSettings.Networks}}{{println $k}}{{end}}" elabs-postgres') do if not defined ELABS_EXISTING_NETWORK set "ELABS_EXISTING_NETWORK=%%n"
    if not defined ELABS_EXISTING_NETWORK exit /b 1
  )
  set "overrideFile=-f compose.existing.yaml"
)
docker compose --env-file .env.docker -f compose.docker.yaml %overrideFile% up -d --build --wait
if errorlevel 1 (
  pause
  exit /b 1
)
echo ELabs ready at http://localhost:8080
