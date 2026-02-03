# Mello Git

A simple, beautiful desktop Git client built with [Wails](https://wails.io) + React.

![Mello Git](https://img.shields.io/badge/Mello-Git-e8a84a?style=flat-square)

## Features

- Open a repository by path
- View current branch and branch list
- List changed files (status: M, A, D, new)
- View diff for the selected file
- Stage / Unstage files
- Create commits with a message
- Recent commit history in the sidebar

## Requirements

- Go 1.22+
- Node.js 18+
- Git (system)
- For building on macOS: Xcode Command Line Tools
- Wails CLI v2.11+ (`go install github.com/wailsapp/wails/v2/cmd/wails@latest`)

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

## Project structure

- `main.go`, `app.go` — Go backend (Wails + git CLI calls)
- `frontend/` — React + TypeScript + Vite
- Bindings in `frontend/wailsjs/` are generated with `wails generate module`

## License

MIT
