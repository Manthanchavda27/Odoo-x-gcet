@echo off
echo ========================================
echo    HRMS System with Test Credentials
echo ========================================
echo.

echo Setting up test credentials...
cd hrms-backend
call npm run seed
echo.

echo Starting HRMS Backend and Frontend...
echo.

echo Backend will run on: http://localhost:5001
echo Frontend will run on: http://localhost:5173
echo.

echo Test Credentials:
echo ==================
echo Admin Login:
echo   Email: admin@hrms.com
echo   Password: password123
echo.
echo Employee Login:
echo   Email: employee@hrms.com  
echo   Password: password123
echo ==================
echo.

start "HRMS Backend" cmd /k "npm start"
timeout /t 3 /nobreak >nul

cd ..
start "HRMS Frontend" cmd /k "cd hrms-frontend && npm run dev"

echo.
echo Both services are starting...
echo You can now login with the credentials shown above!
pause