@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is not installed. Download it from https://nodejs.org and run this again. & pause & exit /b 1)
if not exist node_modules (echo Installing packages, please wait... & call npm install || (pause & exit /b 1))
if not exist data\database.json if "%ADMIN_PASSWORD%"=="" (
  set /p ADMIN_PASSWORD=Choose an admin password for the first run ^(at least 6 characters^): 
)
echo.
echo Starting Barangay Pinya Portal at http://localhost:3000  (close this window to stop it)
start "" http://localhost:3000
node server.js
pause
