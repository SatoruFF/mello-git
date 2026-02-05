@echo off
REM Script to prepare VS Code extension (Windows)

echo Preparing VS Code extension...
echo.

REM Build frontend
if not exist "frontend\dist" (
    echo Building frontend...
    cd frontend
    call npm install
    call npm run build
    cd ..
) else (
    echo Frontend already built
)

REM Compile extension
echo Compiling extension...
cd vscode-extension
if not exist "node_modules" (
    echo Installing extension dependencies...
    call npm install
)

call npm run compile

echo.
echo Done! Now:
echo 1. Open the project in VS Code
echo 2. Press F5 to launch Extension Development Host
echo 3. In the new window: Ctrl+Shift+P → 'Mello Git: Open Git Graph'
echo.

cd ..

pause
