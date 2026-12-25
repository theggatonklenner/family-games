@echo off
cd /d "%~dp0"
for /f "usebackq delims=" %%i in (`powershell -NoProfile -Command "(Get-NetIPConfiguration | Where-Object {$_.IPv4DefaultGateway} | Select-Object -First 1).IPv4Address.IPAddress"`) do set IP=%%i
if "%IP%"=="" (echo Could not find your Wi-Fi address. & pause & exit /b)
echo Games are running at http://%IP%:8123 - keep this window open. If Windows asks, allow access.
start "" "http://%IP%:8123/"
where py >nul 2>nul && (py -m http.server 8123 & pause & exit /b)
where python >nul 2>nul && (python -m http.server 8123 & pause & exit /b)
echo Python was not found, so the games could not start.
pause
