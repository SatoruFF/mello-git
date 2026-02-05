@echo off
REM Script to run Wails application (Windows)

echo Starting Mello Git (Wails)...
echo.

REM Add Go bin to PATH if not already there
set "GOPATH=%USERPROFILE%\go"
if exist "%GOPATH%\bin\wails.exe" (
    set "PATH=%PATH%;%GOPATH%\bin"
)

REM Check if wails is available
where wails >nul 2>&1
if errorlevel 1 (
    echo ERROR: Wails not found in PATH.
    echo.
    echo Please install Wails first:
    echo   go install github.com/wailsapp/wails/v2/cmd/wails@latest
    echo.
    echo Then add %GOPATH%\bin to your PATH environment variable,
    echo or restart your terminal after installation.
    echo.
    pause
    exit /b 1
)

REM Check frontend dependencies
if not exist "frontend\node_modules" (
    echo Installing frontend dependencies...
    cd frontend
    call npm install
    cd ..
)

REM Run in development mode
echo Launching application...
wails dev

pause
