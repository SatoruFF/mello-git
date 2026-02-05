# Mello Git Graph - VS Code Extension

Beautiful Git graph visualization extension for VS Code, built with React and Tailwind CSS.

## Features

- 🎨 Beautiful, modern Git graph visualization
- 📊 Interactive commit graph with branch visualization
- 🎯 Click on commits to see details
- 🌈 Color-coded branches
- ⚡ Fast and responsive

## Development

### Prerequisites

- Node.js and npm
- TypeScript
- VS Code Extension Development Host

### Setup

1. Install dependencies:

```bash
npm install
```

2. Compile TypeScript:

```bash
npm run compile
```

3. Open in VS Code and press F5 to launch Extension Development Host

### Building

To build the extension package:

```bash
npm run package
```

## Integration with Wails App

This extension shares the same frontend codebase as the Wails desktop application. To use the React frontend:

1. Build the frontend:

```bash
cd ../frontend
npm install
npm run build
```

2. Copy the built files to the extension's media directory

3. Update `extension.ts` to serve the built React app from the webview

## License

MIT
