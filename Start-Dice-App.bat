@echo off
title DiceForge 3D Local Server
echo Starting DiceForge 3D at http://localhost:8765 ...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Port 8765 -OpenBrowser
pause
