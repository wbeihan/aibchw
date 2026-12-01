#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if command -v python3 >/dev/null 2>&1; then
  exec python3 proxy.py
fi

if command -v python >/dev/null 2>&1; then
  exec python proxy.py
fi

echo "未找到可由当前用户调用 Python 3 解释器。" >&2
echo "类 Unix 系统上的本代理需要 Python 3。若系统仅将其作为内部依赖，请显式安装用户可用的包：" >&2
echo "  Debian/Ubuntu: sudo apt install python3" >&2
echo "  Fedora/RHEL:   sudo dnf install python3" >&2
echo "  macOS:         brew install python3" >&2
echo "Windows 用户请改用 start-proxy.bat，它只调用系统自带的 PowerShell。" >&2
exit 1
