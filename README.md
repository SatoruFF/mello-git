# Mello Git

A beautiful desktop Git client with stunning graph visualization, built with [Wails](https://wails.io) + React + Tailwind CSS.

![Mello Git](https://img.shields.io/badge/Mello-Git-e8a84a?style=flat-square)

## Features

- 🎨 **Beautiful Git Graph** - Stunning interactive commit graph visualization
- 📊 **Branch Visualization** - Color-coded branches with merge visualization
- 🔍 **Interactive Commits** - Click on commits to see detailed information
- 📁 **Repository Management** - Open repositories by path
- 🌿 **Branch Management** - View current branch and branch list
- 📝 **File Changes** - List changed files (status: M, A, D, new)
- 🔄 **Diff Viewer** - View diff for selected files
- ✅ **Staging** - Stage / Unstage files
- 💬 **Commits** - Create commits with messages
- 📜 **History** - Recent commit history in the sidebar
- 🎯 **Modern UI** - Built with Tailwind CSS for a beautiful, modern interface
- 🔌 **VS Code Extension** - Also available as a VS Code extension

## Requirements

- Go 1.22+
- Node.js 18+
- Git (system)
- For building on macOS: Xcode Command Line Tools
- Wails CLI v2.11+ (`go install github.com/wailsapp/wails/v2/cmd/wails@latest`)

## Quick Start

See `START_HERE.md` for the fastest way to get started, or `HOW_TO_RUN.md` for detailed instructions.

**Desktop Application:**

```bash
# Windows
run-wails.bat

# Linux/Mac
chmod +x run-wails.sh && ./run-wails.sh
```

**VS Code Extension:**

```bash
# Windows
run-vscode.bat

# Linux/Mac
chmod +x run-vscode.sh && ./run-vscode.sh
```

## Development

```bash
# Install frontend dependencies
cd frontend && npm install && cd ..

# Run in development mode (hot reload)
wails dev
```

## Build

```bash
cd frontend && npm run build && cd ..
wails build
```

The built app will be in `build/bin/`.

## VS Code Extension

The project includes a VS Code extension version located in `vscode-extension/`.

To build and use the VS Code extension:

```bash
cd vscode-extension
npm install
npm run compile
npm run package
```

Then install the generated `.vsix` file in VS Code.

For detailed instructions, see `HOW_TO_RUN.md` or `QUICKSTART.md`.

## Project structure

- `main.go`, `app.go` — Go backend (Wails + git CLI calls)
- `frontend/` — React + TypeScript + Vite + Tailwind CSS
- `frontend/src/components/GitGraph.tsx` — Beautiful Git graph visualization component
- `vscode-extension/` — VS Code extension version
- Bindings in `frontend/wailsjs/` are generated with `wails generate module`

## Technologies

- **Backend**: Go + Wails v2
- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Graph Visualization**: Custom SVG-based graph with intelligent layout algorithm

## License

MIT
