@echo off
chcp 65001 >nul
where node >nul 2>nul
if errorlevel 1 (
  echo 未检测到 Node.js（需要 22.5 及以上版本）。
  echo 如果不想安装环境，请前往 Releases 下载内置运行时的 Windows 免安装版：
  echo https://github.com/zhixinhao0-stack/mmgo-open-education/releases/tag/v1.1.0
  pause
  exit /b 1
)
node "%~dp0app\offline\control.mjs" start --root "%~dp0"
if errorlevel 1 (
  pause
  exit /b 1
)
