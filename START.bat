@echo off
title Afza Clinic Launcher
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is not installed or not in your PATH.
  echo Install Node.js from https://nodejs.org then run this file again.
  pause
  exit /b 1
)

if not exist "server\node_modules" (
  echo Installing server dependencies...
  pushd server
  call npm install
  popd
)

if not exist "client\node_modules" (
  echo Installing client dependencies...
  pushd client
  call npm install
  popd
)

echo Starting Afza Clinic server...
start "Afza Clinic Server" /D "%~dp0server" cmd /k npm start

echo Waiting for the server to boot...
timeout /t 4 /nobreak >nul

echo Starting Afza Clinic website...
start "Afza Clinic Website" /D "%~dp0client" cmd /k npm run dev

echo Waiting for the website to boot...
timeout /t 6 /nobreak >nul

start "" http://localhost:3000

echo.
echo ======================================================
echo  Afza Clinic is open at http://localhost:3000
echo  Keep the two server windows open while using the site.
echo  You can close this launcher window.
echo ======================================================
