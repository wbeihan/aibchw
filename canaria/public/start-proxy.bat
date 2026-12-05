@echo off
cd /d "%~dp0"
echo Starting local proxy. Keep this window open.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0proxy.ps1"
pause
