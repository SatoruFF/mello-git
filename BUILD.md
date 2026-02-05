# Build Instructions

## Desktop Application (Wails)

### Prerequisites

- Go 1.22+
- Node.js 18+
- Git installed
- Wails CLI v2.11+

### Development

```bash
# Install frontend dependencies
cd frontend
npm install

# Run in development mode
cd ..
wails dev
```

### Production Build

```bash
# Build frontend
cd frontend
npm run build

# Build desktop app
cd ..
wails build
```

The built application will be in `build/bin/`.

## VS Code Extension

### Development

```bash
cd vscode-extension
npm install
npm run compile

# In VS Code, press F5 to launch Extension Development Host
```

### Package Extension

```bash
cd vscode-extension
npm run package
```

This creates a `.vsix` file that can be installed in VS Code.

### Integration with Frontend

To use the React frontend in the VS Code extension:

1. Build the frontend:

```bash
cd frontend
npm run build
```

2. Copy the `dist` folder contents to `vscode-extension/media/`

3. Update `vscode-extension/src/extension.ts` to serve the built files from the webview

## Features

### Git Graph

- Beautiful SVG-based commit graph
- Color-coded branches
- Interactive commit selection
- Merge visualization
- Responsive layout

### UI

- Modern Tailwind CSS styling
- Dark theme optimized
- Smooth animations
- Responsive design
