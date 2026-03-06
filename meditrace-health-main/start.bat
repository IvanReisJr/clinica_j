@echo off
title Meditrace Health — Iniciando...
color 0A

set ROOT=%~dp0
set BACKEND=%ROOT%backend
set PYTHON=%BACKEND%\venv\Scripts\python.exe

echo.
echo  ==========================================
echo   MEDITRACE HEALTH - Iniciando sistemas...
echo  ==========================================
echo.

echo  [1/2] Iniciando Backend Django (porta 8001)...
start "Django Backend" cmd /k "cd /d "%BACKEND%" && "%PYTHON%" manage.py runserver 127.0.0.1:8001"

timeout /t 2 /nobreak >nul

echo  [2/2] Iniciando Frontend React (npm run dev)...
start "React Frontend" cmd /k "cd /d "%ROOT%" && npm run dev"

timeout /t 3 /nobreak >nul

echo.
echo  ==========================================
echo   Backend  : http://127.0.0.1:8001
echo   Frontend : http://localhost:8082
echo   Admin    : http://127.0.0.1:8001/admin
echo   Login    : admin / admin123
echo  ==========================================
echo.
pause
