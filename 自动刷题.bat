@echo off
chcp 936 >nul
title 中考冲刺工作台 · 自动刷题
cd /d "%~dp0"

if not exist "auto-solve.html" (
  echo 找不到 auto-solve.html，请确认它和本文件在同一个文件夹里。
  pause
  exit /b
)

rem 记录服务没起来才启动，已经在跑就直接复用
powershell -NoProfile -ExecutionPolicy Bypass -Command "try{$c=Get-NetTCPConnection -LocalPort 5178 -State Listen -ErrorAction Stop}catch{}; if($c){exit 0}else{exit 1}"
if errorlevel 1 (
  echo 正在启动记录服务…
  start "Deng-Yx 记录服务" /min powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Minimized -File "%~dp0server.ps1"
  timeout /t 2 >nul
)

echo.
echo 自动刷题已启动：浏览器里会自动随机挑科目、专项和难度，逐题作答并提交。
echo 记录直接写进你平时用的这个工作台，左栏的累计题数会同步涨。
echo 想停下来，在页面右上角点「停止」，或直接关掉这个页面。
echo.
start "" "http://127.0.0.1:5178/auto-solve.html"
exit /b
