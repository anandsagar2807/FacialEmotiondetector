@echo off
echo ================================================
echo   EmotionSense - Starting Frontend Server
echo ================================================
echo.

cd /d "%~dp0frontend"

echo Checking Node.js environment...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js 18+ from https://nodejs.org
    pause
    exit /b 1
)

echo.
echo Node version:
node --version
echo.

echo Checking npm version:
npm --version
echo.

echo Checking if node_modules exists...
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
    if errorlevel 1 (
        echo ERROR: Failed to install dependencies
        pause
        exit /b 1
    )
)

echo.
echo Starting Vite development server...
echo Server will be available at: http://localhost:3000
echo Press Ctrl+C to stop the server
echo.
npm run dev

pause