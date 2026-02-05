# How to Run Mello Git

## Option 1: Desktop Application (Wails) - Recommended for Testing

### Quick Start

**Windows:**

```bash
run-wails.bat
```

**Linux/Mac:**

```bash
chmod +x run-wails.sh
./run-wails.sh
```

**Or manually:**

```bash
# 1. Install dependencies (if not already installed)
cd frontend
npm install
cd ..

# 2. Run the application
wails dev
```

### What to do next:

1. The application window will open
2. Enter the path to your Git repository (e.g., `C:\Users\YourName\Projects\my-repo`)
3. Click "Open"
4. Switch to the **"Graph"** tab to see the beautiful commit graph!

---

## Option 2: VS Code Extension (Git Graph)

### Quick Start

**Windows:**

```bash
run-vscode.bat
```

**Linux/Mac:**

```bash
chmod +x run-vscode.sh
./run-vscode.sh
```

**Or manually:**

```bash
# 1. Build the frontend
cd frontend
npm install
npm run build
cd ..

# 2. Build the extension
cd vscode-extension
npm install
npm run compile
cd ..
```

### Running in VS Code:

1. **Open the project in VS Code**
2. **Press `F5`** (or Run → Start Debugging)
3. A new VS Code window will open (Extension Development Host)
4. In the new window:
   - Open the command palette: `Ctrl+Shift+P` (Windows/Linux) or `Cmd+Shift+P` (Mac)
   - Type: **"Mello Git: Open Git Graph"**
   - Press Enter
5. A panel with the beautiful Git graph will open!

### Using in regular VS Code:

After testing, you can package the extension:

```bash
cd vscode-extension
npm run package
```

Then install the `.vsix` file:

- `Ctrl+Shift+P` → "Extensions: Install from VSIX..."
- Select the created file

---

## What You'll See

### Commit Graph:

- Beautiful SVG visualization
- Color-coded branches (each branch has its own color)
- Click on a commit to see details
- HEAD commit is highlighted with a dashed line
- Merges are visualized with beautiful lines

### Interface:

- Modern design with Tailwind CSS
- Dark theme
- Responsive design

---

## Troubleshooting

### "wails: command not found"

```bash
go install github.com/wailsapp/wails/v2/cmd/wails@latest
```

### Graph doesn't display

1. Make sure a Git repository is open
2. Check that the repository has commits: `git log`
3. Open the developer console (F12) to view errors

### VS Code extension shows placeholder

1. Make sure the frontend is built: `cd frontend && npm run build`
2. Check that the `frontend/dist` folder exists
3. Reload the extension window (Ctrl+R)

### Frontend build errors

```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run build
```

---

## Useful Commands

### Wails Application:

```bash
# Development (with hot reload)
wails dev

# Production build
cd frontend && npm run build && cd .. && wails build
```

### VS Code Extension:

```bash
# Compile TypeScript
cd vscode-extension && npm run compile

# Package extension
cd vscode-extension && npm run package

# Build everything (frontend + extension)
cd vscode-extension && npm run build:all
```

---

## That's It!

You're all set! You now have a beautiful application for Git graph visualization.

**Tip:** Start with the Wails application (`wails dev`) - it's the quickest way to see everything in action.
