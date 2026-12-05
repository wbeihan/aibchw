#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if command -v python3 >/dev/null 2>&1; then
  exec python3 proxy.py
fi

if command -v python >/dev/null 2>&1; then
  exec python proxy.py
fi

echo "No user-callable Python 3 interpreter found." >&2
echo "This proxy needs Python 3 on Unix-like systems. Install it with your package manager:" >&2
echo "  Debian/Ubuntu: sudo apt install python3" >&2
echo "  Fedora/RHEL:   sudo dnf install python3" >&2
echo "  macOS:         brew install python3" >&2
echo "On Windows, use start-proxy.bat instead (PowerShell only, no extra install)." >&2
exit 1
