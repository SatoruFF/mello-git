// VS Code adapter for React app
// This file is used when running in VS Code webview instead of Wails

let isVSCode = false;
let vscodeAdapter: any = null;

// Check if running in VS Code
if (typeof window !== "undefined" && (window as any).vscodeAPI) {
  isVSCode = true;
  // Dynamically import the adapter
  import("./vscode-git-adapter").then((module) => {
    vscodeAdapter = module.gitAdapter;
  });
}

export function getGitAPI() {
  if (isVSCode && vscodeAdapter) {
    return vscodeAdapter;
  }
  // Default to Wails bindings
  return require("../wailsjs/go/main/App");
}

export const isVSCodeEnvironment = isVSCode;
