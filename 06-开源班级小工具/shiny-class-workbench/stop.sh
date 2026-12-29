#!/usr/bin/env bash
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
node "$DIR/app/offline/control.mjs" stop --root "$DIR"
echo "闪光班本地服务已停止。"
