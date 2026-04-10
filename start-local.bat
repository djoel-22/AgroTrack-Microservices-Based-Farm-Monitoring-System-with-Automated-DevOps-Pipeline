@echo off
REM ═══════════════════════════════════════════════════════════════
REM AgroTrack - Local Development Startup Script (No Docker)
REM Requires: Node.js, MongoDB running locally or via Atlas
REM ═══════════════════════════════════════════════════════════════

echo.
echo  ====================================================
echo   AgroTrack - Starting all services (no Docker)
echo  ====================================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed. Please install from nodejs.org
    pause
    exit /b 1
)

REM Install dependencies for all services
echo [1/5] Installing dependencies...

cd /d "d:\Devops proj\agrotrack\services\user-service"
if not exist node_modules (
    echo      Installing user-service deps...
    call npm install --silent
)

cd /d "d:\Devops proj\agrotrack\services\crop-service"
if not exist node_modules (
    echo      Installing crop-service deps...
    call npm install --silent
)

cd /d "d:\Devops proj\agrotrack\services\sensor-service"
if not exist node_modules (
    echo      Installing sensor-service deps...
    call npm install --silent
)

cd /d "d:\Devops proj\agrotrack\services\notification-service"
if not exist node_modules (
    echo      Installing notification-service deps...
    call npm install --silent
)

cd /d "d:\Devops proj\agrotrack\frontend"
if not exist node_modules (
    echo      Installing frontend deps...
    call npm install --silent
)

echo [2/5] Dependencies ready!
echo.

REM Copy .env files if they don't exist
echo [3/5] Setting up .env files...
if not exist "d:\Devops proj\agrotrack\services\user-service\.env" (
    copy "d:\Devops proj\agrotrack\services\user-service\.env.example" "d:\Devops proj\agrotrack\services\user-service\.env" >nul
)
if not exist "d:\Devops proj\agrotrack\services\crop-service\.env" (
    copy "d:\Devops proj\agrotrack\services\crop-service\.env.example" "d:\Devops proj\agrotrack\services\crop-service\.env" >nul
)
if not exist "d:\Devops proj\agrotrack\services\sensor-service\.env" (
    copy "d:\Devops proj\agrotrack\services\sensor-service\.env.example" "d:\Devops proj\agrotrack\services\sensor-service\.env" >nul
)
if not exist "d:\Devops proj\agrotrack\services\notification-service\.env" (
    copy "d:\Devops proj\agrotrack\services\notification-service\.env.example" "d:\Devops proj\agrotrack\services\notification-service\.env" >nul
)

echo [4/5] Updating .env files to use localhost MongoDB...
REM Override MONGO_URI to use localhost instead of docker hostname "mongo"
powershell -Command "(Get-Content 'd:\Devops proj\agrotrack\services\user-service\.env') -replace 'mongodb://mongo:', 'mongodb://localhost:' | Set-Content 'd:\Devops proj\agrotrack\services\user-service\.env'"
powershell -Command "(Get-Content 'd:\Devops proj\agrotrack\services\crop-service\.env') -replace 'mongodb://mongo:', 'mongodb://localhost:' | Set-Content 'd:\Devops proj\agrotrack\services\crop-service\.env'"
powershell -Command "(Get-Content 'd:\Devops proj\agrotrack\services\sensor-service\.env') -replace 'mongodb://mongo:', 'mongodb://localhost:' | Set-Content 'd:\Devops proj\agrotrack\services\sensor-service\.env'"
powershell -Command "(Get-Content 'd:\Devops proj\agrotrack\services\notification-service\.env') -replace 'mongodb://mongo:', 'mongodb://localhost:' | Set-Content 'd:\Devops proj\agrotrack\services\notification-service\.env'"

echo [5/5] Starting services in separate windows...
echo.
echo  ┌─────────────────────────────────────────────────────┐
echo  │  Services starting in separate terminal windows:    │
echo  │  - User Service        → http://localhost:3001      │
echo  │  - Crop Service        → http://localhost:3002      │
echo  │  - Sensor Service      → http://localhost:3003      │
echo  │  - Notification Svc    → http://localhost:3004      │
echo  │  - Frontend            → http://localhost:3000      │
echo  │                                                     │
echo  │  ⚠️  MongoDB must be running on localhost:27017     │
echo  │     Install MongoDB: https://www.mongodb.com/try/  │
echo  │     download/community                              │
echo  └─────────────────────────────────────────────────────┘
echo.

start "User Service :3001" cmd /k "cd /d d:\Devops proj\agrotrack\services\user-service && npm start"
timeout /t 2 /nobreak >nul

start "Crop Service :3002" cmd /k "cd /d d:\Devops proj\agrotrack\services\crop-service && npm start"
timeout /t 2 /nobreak >nul

start "Sensor Service :3003" cmd /k "cd /d d:\Devops proj\agrotrack\services\sensor-service && npm start"
timeout /t 2 /nobreak >nul

start "Notification Service :3004" cmd /k "cd /d d:\Devops proj\agrotrack\services\notification-service && npm start"
timeout /t 3 /nobreak >nul

start "Frontend :3000" cmd /k "cd /d d:\Devops proj\agrotrack\frontend && npm start"

echo.
echo  ✅ All services launched in separate windows!
echo  🌐 Opening browser in 10 seconds...
timeout /t 10 /nobreak >nul
start http://localhost:3000

pause
