@echo off
echo Starting HRMS Backend and Frontend...

start "Backend" cmd /k "cd hrms-backend && npm start"
timeout /t 3 /nobreak >nul
start "Frontend" cmd /k "cd hrms-frontend && npm run dev"

echo Both services are starting...
echo Backend will run on port 5000
echo Frontend will run on port 5173
pause