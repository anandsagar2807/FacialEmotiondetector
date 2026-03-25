@echo off
echo ================================================
echo   EmotionSense - Starting Full Application
echo ================================================
echo.
echo This will start both the backend and frontend servers.
echo.

:: Start backend in a new window
echo Starting Backend Server...
start "EmotionSense Backend" cmd /c "%~dp0start-backend.bat"

:: Wait a bit for backend to start
timeout /t 3 /nobreak >nul

:: Start frontend in a new window
echo Starting Frontend Server...
start "EmotionSense Frontend" cmd /c "%~dp0start-frontend.bat"

echo.
echo ================================================
echo   Both servers are starting!
echo ================================================
echo.
echo   Backend:  http://localhost:8000
echo   Frontend: http://localhost:3000
echo.
echo   Two new windows have been opened.
echo   Close this window and use those windows.
echo ================================================
echo.
pause