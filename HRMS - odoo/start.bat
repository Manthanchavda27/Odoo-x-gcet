@echo off
echo Starting Dayflow HRMS...
echo.

echo Starting Backend Server...
start "Backend" cmd /k "cd /d backend && npm start"

timeout /t 3 /nobreak >nul

echo Starting Frontend...
start "Frontend" cmd /k "npm start"

echo.
echo Both servers are starting...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
pause