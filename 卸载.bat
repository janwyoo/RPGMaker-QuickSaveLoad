@echo off
setlocal
set "G=%~1"
if defined G if "%G:~-1%"=="\" set "G=%G:~0,-1%"
if defined G (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0QuickSaveLoad_Setup.ps1" -Mode uninstall -GamePath "%G%"
) else (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0QuickSaveLoad_Setup.ps1"
)
echo.
pause
