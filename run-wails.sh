#!/bin/bash
# Script to run Wails application

echo "Starting Mello Git (Wails)..."
echo ""

# Add Go bin to PATH if not already there
if [ -d "$HOME/go/bin" ]; then
    export PATH="$PATH:$HOME/go/bin"
fi

# Check if wails is available
if ! command -v wails &> /dev/null; then
    echo "ERROR: Wails not found in PATH."
    echo ""
    echo "Please install Wails first:"
    echo "  go install github.com/wailsapp/wails/v2/cmd/wails@latest"
    echo ""
    echo "Then add \$HOME/go/bin to your PATH, or restart your terminal."
    echo ""
    exit 1
fi

# Check frontend dependencies
if [ ! -d "frontend/node_modules" ]; then
    echo "Installing frontend dependencies..."
    cd frontend
    npm install
    cd ..
fi

# Run in development mode
echo "Launching application..."
wails dev
