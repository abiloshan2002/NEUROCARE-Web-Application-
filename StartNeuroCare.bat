@echo off
title NeuroCare - Starting Both Servers
echo ============================================
echo   NeuroCare - Mental Wellness System
echo ============================================
echo.
echo [1/3] Installing Python dependencies...
cd /d "%~dp0backend"
pip install -r requirements.txt >nul 2>&1
echo       Python dependencies ready.

echo [2/3] Starting Flask backend on port 5000...
start "NeuroCare-Backend" cmd /k "cd /d %~dp0backend && python server.py"

echo.
echo Waiting 5 seconds for backend to load models...
timeout /t 5 /nobreak >nul

echo [3/3] Starting React frontend on port 3000...
cd /d "%~dp0frontend"
start "NeuroCare-Frontend" cmd /k "cd /d %~dp0frontend && npm install && npm run dev"

echo.
echo ============================================
echo   Both servers starting...
echo.
echo   Frontend:  http://localhost:3000
echo   Backend:   http://localhost:5000
echo   Database:  SQLite (neurocare.db)
echo.
echo   Open http://localhost:3000 in your browser!
echo ============================================
echo.
pause
