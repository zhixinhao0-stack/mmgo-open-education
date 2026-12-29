#!/usr/bin/env bash
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
if ! command -v node >/dev/null 2>&1; then
  echo "未检测到 Node.js（需要 22.5+）。Windows 用户请下载 Releases 免安装版。"
  exit 1
fi
node "$DIR/app/offline/control.mjs" start --root "$DIR"
