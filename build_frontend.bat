@echo off
echo Building React frontend for production...
cd /d "%~dp0frontend"
call npm install
call npm run build
echo.
echo Build complete. Run 'python backend/server.py' to serve everything.
pause
