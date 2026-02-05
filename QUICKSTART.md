# Quick Start - How to Run the Application

## Option 1: Desktop Application (Wails)

### Step 1: Install Dependencies

```bash
# Install frontend dependencies
cd frontend
npm install
cd ..
```

### Step 2: Run in Development Mode

```bash
wails dev
```

The application will open in a separate window with hot reload enabled.

### Step 3: Open a Git Repository

1. In the opened application, enter the path to your Git repository
2. Click "Open"
3. Switch to the "Graph" tab to see the beautiful commit graph!

---

## Option 2: VS Code Extension

### Step 1: Build the Frontend

```bash
cd frontend
npm install
npm run build
cd ..
```

### Step 2: Build the Extension

```bash
cd vscode-extension
npm install
npm run compile
cd ..
```

### Step 3: Run the Extension in VS Code

1. Open the project in VS Code
2. Press `F5` or select "Run > Start Debugging"
3. A new VS Code window will open (Extension Development Host)
4. In the new window, open the command palette (`Ctrl+Shift+P` / `Cmd+Shift+P`)
5. Type "Mello Git: Open Git Graph" and press Enter
6. A panel with the Git graph will open!

### Step 4: Using in Regular VS Code

After testing, you can package the extension:

```bash
cd vscode-extension
npm run package
```

This creates a `.vsix` file that can be installed in VS Code:

- `Ctrl+Shift+P` → "Extensions: Install from VSIX..."
- Select the created `.vsix` file

---

## Features

### Commit Graph

- **Beautiful Visualization** - SVG graph with smooth lines
- **Color-coded Branches** - each branch has its own color
- **Interactive** - click on a commit to see details
- **HEAD Marker** - current commit is highlighted
- **Merges** - visualization of branch merges

### UI

- **Tailwind CSS** - modern design
- **Dark Theme** - optimized for work
- **Responsive** - works on different screen sizes

---

## Troubleshooting

### Wails not found

```bash
go install github.com/wailsapp/wails/v2/cmd/wails@latest
```

### Frontend won't build

```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run build
```

### VS Code extension not working

1. Make sure the frontend is built: `cd frontend && npm run build`
2. Check that `frontend/dist` exists
3. Reload the extension window (Ctrl+R in Extension Development Host)

### Graph not displaying

1. Make sure a Git repository is open
2. Check that the repository has commits
3. Open the developer console (F12) to view errors

---

## Development Commands

### Wails Application

```bash
# Development with hot reload
wails dev

# Production build
cd frontend && npm run build && cd .. && wails build
```

### VS Code Extension

```bash
# Compile TypeScript
cd vscode-extension && npm run compile

# Package extension
cd vscode-extension && npm run package
```

---

## Next Steps

1. **Explore the code** - check out `frontend/src/App.tsx` and `frontend/src/components/GitGraph.tsx`
2. **Customize** - tweak colors in `tailwind.config.js` to match your style
3. **Add features** - extend the functionality in `app.go`
4. **Share it** - publish the extension to VS Code Marketplace when you're ready!
