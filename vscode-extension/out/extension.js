"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
function activate(context) {
    console.log("Mello Git Graph extension is now active!");
    // Register command to open Git Graph
    const disposable = vscode.commands.registerCommand("melloGit.openGraph", () => {
        GitGraphPanel.createOrShow(context.extensionPath);
    });
    context.subscriptions.push(disposable);
    // Register view provider
    const provider = new GitGraphProvider(context);
    context.subscriptions.push(vscode.window.registerTreeDataProvider("melloGitGraph", provider));
}
class GitGraphProvider {
    constructor(context) {
        this.context = context;
    }
    getTreeItem(element) {
        return element;
    }
    getChildren(element) {
        return Promise.resolve([new vscode.TreeItem("Open Git Graph", vscode.TreeItemCollapsibleState.None)]);
    }
}
class GitGraphPanel {
    static createOrShow(extensionPath) {
        const column = vscode.window.activeTextEditor ? vscode.window.activeTextEditor.viewColumn : undefined;
        // If we already have a panel, show it.
        if (GitGraphPanel.currentPanel) {
            GitGraphPanel.currentPanel._panel.reveal(column);
            return;
        }
        // Otherwise, create a new panel.
        const panel = vscode.window.createWebviewPanel(GitGraphPanel.viewType, "Git Graph", column || vscode.ViewColumn.One, {
            enableScripts: true,
            localResourceRoots: [
                vscode.Uri.file(path.join(extensionPath, "media")),
                vscode.Uri.file(path.join(extensionPath, "out")),
                vscode.Uri.file(path.join(extensionPath, "..", "frontend", "dist")),
            ],
            retainContextWhenHidden: true,
        });
        GitGraphPanel.currentPanel = new GitGraphPanel(panel, extensionPath);
    }
    constructor(panel, extensionPath) {
        this._disposables = [];
        this._panel = panel;
        // Set the webview's initial html content
        this._update();
        // Listen for when the panel is disposed
        // This happens when the user closes the panel or when the panel is closed programmatically
        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);
        // Handle messages from the webview
        this._panel.webview.onDidReceiveMessage((message) => {
            switch (message.command) {
                case "getRepoPath":
                    this._getRepoPath(message.id);
                    return;
                case "executeGit":
                    this._executeGit(message.args, message.id);
                    return;
            }
        }, null, this._disposables);
    }
    async _getRepoPath(messageId) {
        const workspaceFolders = vscode.workspace.workspaceFolders;
        let repoPath = "";
        if (workspaceFolders && workspaceFolders.length > 0) {
            // Find git repository
            for (const folder of workspaceFolders) {
                const gitPath = path.join(folder.uri.fsPath, ".git");
                if (fs.existsSync(gitPath)) {
                    repoPath = folder.uri.fsPath;
                    break;
                }
            }
            if (!repoPath) {
                repoPath = workspaceFolders[0].uri.fsPath;
            }
        }
        this._panel.webview.postMessage({
            id: messageId,
            result: repoPath,
        });
    }
    async _executeGit(args, messageId) {
        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (!workspaceFolders || workspaceFolders.length === 0) {
            this._panel.webview.postMessage({
                id: messageId,
                error: "No workspace folder open",
            });
            return;
        }
        const { exec } = require("child_process");
        const repoPath = workspaceFolders[0].uri.fsPath;
        exec(`git ${args.join(" ")}`, { cwd: repoPath }, (error, stdout, stderr) => {
            if (error) {
                this._panel.webview.postMessage({
                    id: messageId,
                    error: error.message || stderr,
                });
            }
            else {
                this._panel.webview.postMessage({
                    id: messageId,
                    result: stdout || stderr,
                });
            }
        });
    }
    _update() {
        const webview = this._panel.webview;
        this._panel.webview.html = this._getHtmlForWebview(webview);
    }
    _getHtmlForWebview(webview) {
        // Get path to resource on disk
        const extensionPath = path.dirname(__dirname);
        const mediaPath = path.join(extensionPath, "..", "frontend", "dist");
        // Convert to webview URI
        const getUri = (file) => {
            return webview.asWebviewUri(vscode.Uri.file(path.join(mediaPath, file)));
        };
        // Check if dist folder exists
        const indexPath = path.join(mediaPath, "index.html");
        if (!fs.existsSync(indexPath)) {
            // Return placeholder if frontend not built
            return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Mello Git Graph</title>
    <style>
        body {
            margin: 0;
            padding: 40px;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: #16151a;
            color: #e8e4df;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            text-align: center;
        }
        h1 { color: #e8a84a; }
        code {
            background: #25242b;
            padding: 2px 6px;
            border-radius: 4px;
            font-family: monospace;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Mello Git Graph</h1>
        <p>Frontend not built yet. Please run:</p>
        <p><code>cd frontend && npm run build</code></p>
        <p style="color: #8a8694; font-size: 14px; margin-top: 20px;">
            Then reload the extension window.
        </p>
    </div>
</body>
</html>`;
        }
        // Read and modify index.html to inject VS Code API
        let html = fs.readFileSync(indexPath, "utf-8");
        // Inject VS Code API before closing body tag
        const vscodeScript = `
    <script>
        (function() {
            const vscode = acquireVsCodeApi();
            let messageId = 0;
            const pendingMessages = new Map();
            
            // Listen for messages from extension
            window.addEventListener('message', (event) => {
                const data = event.data;
                if (data.id && pendingMessages.has(data.id)) {
                    const { resolve, reject } = pendingMessages.get(data.id);
                    pendingMessages.delete(data.id);
                    if (data.error) {
                        reject(new Error(data.error));
                    } else {
                        resolve(data.result);
                    }
                }
            });
            
            // VS Code API bridge
            window.vscodeAPI = {
                getRepoPath: () => {
                    return new Promise((resolve) => {
                        const id = ++messageId;
                        pendingMessages.set(id, { resolve, reject: () => {} });
                        vscode.postMessage({ command: 'getRepoPath', id });
                    });
                },
                executeGit: (args) => {
                    return new Promise((resolve, reject) => {
                        const id = ++messageId;
                        pendingMessages.set(id, { resolve, reject });
                        vscode.postMessage({ command: 'executeGit', args, id });
                    });
                }
            };
        })();
    </script>`;
        // Replace script src paths with webview URIs
        html = html.replace(/src="([^"]+)"/g, (match, src) => {
            if (src.startsWith("http") || src.startsWith("//")) {
                return match;
            }
            return `src="${getUri(src)}"`;
        });
        html = html.replace(/href="([^"]+)"/g, (match, href) => {
            if (href.startsWith("http") || href.startsWith("//") || href.startsWith("#")) {
                return match;
            }
            if (href.endsWith(".css") || href.endsWith(".js")) {
                return `href="${getUri(href)}"`;
            }
            return match;
        });
        // Inject VS Code API script before closing body tag
        html = html.replace("</body>", vscodeScript + "</body>");
        return html;
    }
    dispose() {
        GitGraphPanel.currentPanel = undefined;
        // Clean up our resources
        while (this._disposables.length) {
            const x = this._disposables.pop();
            if (x) {
                x.dispose();
            }
        }
    }
}
GitGraphPanel.viewType = "melloGitGraph";
//# sourceMappingURL=extension.js.map