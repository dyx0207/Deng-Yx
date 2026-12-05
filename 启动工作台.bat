@echo off
cd /d "%~dp0"
if not exist "server.ps1" (
  echo 找不到 server.ps1，先直接打开离线页面。
  start "" "index.html"
  exit /b
)
start "Deng-Yx 记录服务" /min powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Minimized -File "%~dp0server.ps1"
timeout /t 2 >nul
start "" "http://127.0.0.1:5178/"
exit /b
