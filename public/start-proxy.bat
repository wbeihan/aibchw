@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在启动本地代理，请勿关闭此窗口。
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0proxy.ps1"
pause
