@echo off
chcp 65001 >nul
where node >nul 2>nul
if errorlevel 1 (
  echo 未检测到 Node.js。
  pause
  exit /b 1
)
node "%~dp0app\offline\control.mjs" stop --root "%~dp0"
echo 闪光班本地服务已停止。
timeout /t 2 >nul
