@echo off
REM ═══════════════════════════════════════════════════════════════
REM AgroTrack - Install all npm dependencies
REM Run this once before starting
REM ═══════════════════════════════════════════════════════════════

echo.
echo  Installing AgroTrack dependencies...
echo  ======================================
echo.

echo [1/5] user-service...
cd /d "d:\Devops proj\agrotrack\services\user-service"
call npm install
echo.

echo [2/5] crop-service...
cd /d "d:\Devops proj\agrotrack\services\crop-service"
call npm install
echo.

echo [3/5] sensor-service...
cd /d "d:\Devops proj\agrotrack\services\sensor-service"
call npm install
echo.

echo [4/5] notification-service...
cd /d "d:\Devops proj\agrotrack\services\notification-service"
call npm install
echo.

echo [5/5] frontend...
cd /d "d:\Devops proj\agrotrack\frontend"
call npm install
echo.

echo  ✅ All dependencies installed!
echo  Now run: start-local.bat
echo.
pause
