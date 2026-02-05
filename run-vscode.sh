#!/bin/bash
# Script to prepare VS Code extension

echo "Preparing VS Code extension..."
echo ""

# Build frontend
if [ ! -d "frontend/dist" ]; then
    echo "Building frontend..."
    cd frontend
    npm install
    npm run build
    cd ..
else
    echo "Frontend already built"
fi

# Compile extension
echo "Compiling extension..."
cd vscode-extension
if [ ! -d "node_modules" ]; then
    echo "Installing extension dependencies..."
    npm install
fi

npm run compile

echo ""
echo "Done! Now:"
echo "1. Open the project in VS Code"
echo "2. Press F5 to launch Extension Development Host"
echo "3. In the new window: Ctrl+Shift+P → 'Mello Git: Open Git Graph'"
echo ""

cd ..
