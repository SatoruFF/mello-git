// VS Code Git API adapter - copy of the adapter from extension
// This allows the React app to work in VS Code webview

export interface GitAdapter {
  OpenRepo(path: string): Promise<string>;
  GetRepoPath(): Promise<string>;
  GetStatus(): Promise<any>;
  GetBranches(): Promise<string[]>;
  GetLog(n: number): Promise<any[]>;
  GetDiff(path: string): Promise<string>;
  StageFile(path: string): Promise<string>;
  UnstageFile(path: string): Promise<string>;
  Commit(message: string): Promise<string>;
  GetGraphData(limit: number): Promise<any>;
}

class VSCodeGitAdapter implements GitAdapter {
  private vscode: any;

  constructor() {
    this.vscode = (window as any).vscodeAPI;
  }

  private async executeGit(args: string[]): Promise<string> {
    return this.vscode.executeGit(args);
  }

  async OpenRepo(path: string): Promise<string> {
    return "";
  }

  async GetRepoPath(): Promise<string> {
    return this.vscode.getRepoPath();
  }

  async GetStatus(): Promise<any> {
    const [statusOut, branchOut] = await Promise.all([
      this.executeGit(["status", "--porcelain", "-b"]),
      this.executeGit(["rev-parse", "--abbrev-ref", "HEAD"]).catch(() => ""),
    ]);

    const lines = statusOut.split("\n").filter((l: string) => l);
    const branch = branchOut.trim() || lines[0]?.replace("## ", "").split("...")[0] || "";

    const changedFiles: any[] = [];
    for (const line of lines.slice(1)) {
      if (line.length >= 4) {
        const x = line[0];
        const y = line[1];
        let path = line.slice(3).trim();
        if (path.includes(" -> ")) {
          path = path.split(" -> ")[1];
        }
        changedFiles.push({
          path,
          status: (x + y).trim(),
          staged: x !== " " && x !== "?",
        });
      }
    }

    return {
      branch,
      changedFiles,
      error: "",
    };
  }

  async GetBranches(): Promise<string[]> {
    const out = await this.executeGit(["branch", "--format=%(refname:short)"]);
    return out ? out.split("\n").filter((b: string) => b) : [];
  }

  async GetLog(n: number): Promise<any[]> {
    const out = await this.executeGit(["log", "-n", String(n), "--format=%H%x00%s%x00%an%x00%ci"]);

    const entries: any[] = [];
    for (const line of out.split("\n")) {
      const parts = line.split("\x00");
      if (parts.length >= 4) {
        entries.push({
          hash: parts[0].substring(0, 7),
          msg: parts[1],
          author: parts[2],
          date: parts[3].substring(0, 10),
        });
      }
    }
    return entries;
  }

  async GetDiff(path: string): Promise<string> {
    const args = ["diff"];
    if (path) {
      args.push("--", path);
    }
    return this.executeGit(args);
  }

  async StageFile(path: string): Promise<string> {
    return this.executeGit(["add", path]);
  }

  async UnstageFile(path: string): Promise<string> {
    return this.executeGit(["restore", "--staged", path]);
  }

  async Commit(message: string): Promise<string> {
    return this.executeGit(["commit", "-m", message]);
  }

  async GetGraphData(limit: number): Promise<any> {
    const headHash = await this.executeGit(["rev-parse", "HEAD"]).catch(() => "");
    const branches = await this.GetBranches();

    const out = await this.executeGit([
      "log",
      "-n",
      String(limit),
      "--all",
      "--format=%H%x00%P%x00%s%x00%an%x00%ci%x00%d",
    ]);

    const commits: any[] = [];
    for (const line of out.split("\n")) {
      if (!line) continue;
      const parts = line.split("\x00");
      if (parts.length < 5) continue;

      const hash = parts[0];
      const parentsStr = parts[1];
      const msg = parts[2];
      const author = parts[3];
      const date = parts[4];
      const branchRef = parts[5] || "";

      let branch = "";
      if (branchRef.includes("HEAD ->")) {
        const refParts = branchRef.split("HEAD ->");
        if (refParts.length > 1) {
          const branchPart = refParts[1].trim();
          const idx = branchPart.indexOf(",");
          branch = idx > 0 ? branchPart.substring(0, idx).trim() : branchPart.trim();
        }
      }

      const parents: string[] = [];
      if (parentsStr) {
        for (const p of parentsStr.split(/\s+/)) {
          if (p.length >= 7) {
            parents.push(p.substring(0, 7));
          }
        }
      }

      commits.push({
        hash,
        shortHash: hash.substring(0, 7),
        msg,
        author,
        date: date.substring(0, 10),
        parents,
        branch,
        isHead: hash.trim() === headHash.trim(),
      });
    }

    return {
      commits,
      branches,
    };
  }
}

export const gitAdapter = new VSCodeGitAdapter();
