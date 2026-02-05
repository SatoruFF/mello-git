# Setup Guide

## Installing Wails CLI

If you get `wails: command not found`, you need to install Wails first.

### Install Wails

```bash
go install github.com/wailsapp/wails/v2/cmd/wails@latest
```

### Add to PATH

After installation, Wails will be in your Go bin directory. You need to add it to your PATH:

**Windows:**

1. Find your Go bin path: `go env GOPATH` (usually `C:\Users\YourName\go\bin`)
2. Add it to your PATH:
   - Open System Properties → Environment Variables
   - Add `C:\Users\YourName\go\bin` to your User PATH
   - Restart your terminal

**Or temporarily for current session:**

```bash
# In Git Bash / MINGW64
export PATH="$PATH:/c/Users/YourName/go/bin"

# In PowerShell
$env:PATH += ";C:\Users\YourName\go\bin"

# In CMD
set PATH=%PATH%;C:\Users\YourName\go\bin
```

**Linux/Mac:**
Add to your `~/.bashrc` or `~/.zshrc`:

```bash
export PATH="$PATH:$HOME/go/bin"
```

Then restart your terminal or run:

```bash
source ~/.bashrc  # or source ~/.zshrc
```

### Verify Installation

```bash
wails version
```

You should see something like `v2.11.0`.

### Quick Fix for Current Session

If you just want to run it now without changing PATH permanently:

**Windows (Git Bash):**

```bash
export PATH="$PATH:/c/Users/Satoru/go/bin"
wails dev
```

**Windows (PowerShell):**

```powershell
$env:PATH += ";C:\Users\Satoru\go\bin"
wails dev
```

**Linux/Mac:**

```bash
export PATH="$PATH:$HOME/go/bin"
wails dev
```

The scripts (`run-wails.bat` and `run-wails.sh`) will automatically try to add the Go bin path, but it's better to add it to your PATH permanently.
