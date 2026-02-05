import { useState, useEffect, useCallback } from "react";
import {
  OpenRepo,
  GetRepoPath,
  GetStatus,
  GetBranches,
  GetLog,
  GetDiff,
  StageFile,
  UnstageFile,
  Commit,
  GetGraphData,
} from "../wailsjs/go/main/App";
import type { main } from "../wailsjs/go/models";
import GitGraph from "./components/GitGraph";
import "./style.css";

function statusBadgeClass(status: string): string {
  const s = (status || "").trim();
  if (s === "??" || s.includes("?")) return "bg-border text-text-muted";
  if (s.includes("M")) return "bg-accent/30 text-accent";
  if (s.includes("A")) return "bg-success/25 text-success";
  if (s.includes("D")) return "bg-danger/25 text-danger";
  return "bg-border text-text-muted";
}

function statusLabel(status: string): string {
  const s = (status || "").trim();
  if (s === "??") return "new";
  if (s.includes("M")) return "M";
  if (s.includes("A")) return "A";
  if (s.includes("D")) return "D";
  return s || "?";
}

function renderDiff(text: string) {
  return text.split("\n").map((line, i) => {
    if (line.startsWith("+") && !line.startsWith("+++")) {
      return (
        <div key={i} className="text-success">
          {line}
        </div>
      );
    }
    if (line.startsWith("-") && !line.startsWith("---")) {
      return (
        <div key={i} className="text-danger">
          {line}
        </div>
      );
    }
    return (
      <div key={i} className="text-text-muted">
        {line}
      </div>
    );
  });
}

const LAST_REPO_KEY = "mello-git-last-repo";

function App() {
  // Load last opened repo from localStorage
  const [repoPath, setRepoPath] = useState(() => {
    try {
      return localStorage.getItem(LAST_REPO_KEY) || "";
    } catch {
      return "";
    }
  });
  const [openError, setOpenError] = useState("");
  const [status, setStatus] = useState<main.GitStatus | null>(null);
  const [branches, setBranches] = useState<string[]>([]);
  const [log, setLog] = useState<main.GetLogEntry[]>([]);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [diff, setDiff] = useState("");
  const [commitMsg, setCommitMsg] = useState("");
  const [commitError, setCommitError] = useState("");
  const [commitSuccess, setCommitSuccess] = useState(false);
  const [showGraph, setShowGraph] = useState(true);
  const [graphData, setGraphData] = useState<any>({ commits: [], branches: [] });

  const refresh = useCallback(async () => {
    const path = await GetRepoPath();
    // Only update repo path when we have one from backend - don't clear user input when no repo is open yet
    if ((path ?? "") !== "") {
      setRepoPath(path ?? "");
      // Save to localStorage
      try {
        localStorage.setItem(LAST_REPO_KEY, path ?? "");
      } catch {
        // Ignore localStorage errors
      }
    }
    if (!path) {
      setStatus(null);
      setBranches([]);
      setLog([]);
      setSelectedFile(null);
      setDiff("");
      setGraphData({ commits: [], branches: [] });
      return;
    }
    const st = await GetStatus();
    setStatus(st);
    try {
      const br = await GetBranches();
      setBranches(br || []);
    } catch {
      setBranches([]);
    }
    try {
      const entries = await GetLog(15);
      setLog(entries || []);
    } catch {
      setLog([]);
    }
    if (selectedFile) {
      try {
        const d = await GetDiff(selectedFile);
        setDiff(d || "");
      } catch {
        setDiff("");
      }
    } else {
      setDiff("");
    }
    // Load graph data
    try {
      const graph = await GetGraphData(50);
      setGraphData({
        commits: graph.commits || [],
        branches: graph.branches || branches,
      });
    } catch {
      setGraphData({ commits: [], branches: branches });
    }
  }, [selectedFile, branches]);

  const handleOpen = useCallback(async () => {
    const path = (document.getElementById("repo-path") as HTMLInputElement)?.value?.trim() || repoPath;
    setOpenError("");
    const err = await OpenRepo(path);
    if (err) {
      setOpenError(err);
      return;
    }
    setRepoPath(path);
    // Save to localStorage
    try {
      localStorage.setItem(LAST_REPO_KEY, path);
    } catch {
      // Ignore localStorage errors
    }
    refresh();
  }, [repoPath, refresh]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Try to open last repo on mount if we have one saved
  useEffect(() => {
    const lastRepo = localStorage.getItem(LAST_REPO_KEY);
    if (lastRepo && lastRepo.trim() && !repoPath) {
      // Small delay to let the UI render first
      const timer = setTimeout(async () => {
        const path = lastRepo.trim();
        setOpenError("");
        const err = await OpenRepo(path);
        if (!err) {
          setRepoPath(path);
          refresh();
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, []); // Only run on mount

  const handleFileClick = async (path: string) => {
    setSelectedFile(path);
    try {
      const d = await GetDiff(path);
      setDiff(d || "");
    } catch {
      setDiff("");
    }
  };

  const handleStage = async (path: string, staged: boolean) => {
    try {
      if (staged) {
        await UnstageFile(path);
      } else {
        await StageFile(path);
      }
      refresh();
    } catch (_) {}
  };

  const handleCommit = async () => {
    setCommitError("");
    setCommitSuccess(false);
    const msg = commitMsg.trim();
    if (!msg) {
      setCommitError("Enter a commit message");
      return;
    }
    try {
      await Commit(msg);
      setCommitMsg("");
      setCommitSuccess(true);
      refresh();
      setTimeout(() => setCommitSuccess(false), 2000);
    } catch (e: unknown) {
      setCommitError(e instanceof Error ? e.message : String(e));
    }
  };

  const hasStaged = status?.changedFiles?.some((f) => f.staged) ?? false;

  if (!repoPath) {
    return (
      <div className="flex flex-col h-full bg-bg">
        <header className="flex-shrink-0 flex items-center gap-4 px-5 py-3 bg-bg-card border-b border-border">
          <div className="flex items-center gap-2 font-semibold text-xl text-text tracking-tight">
            <div className="w-7 h-7 bg-gradient-to-br from-accent to-accent-dim rounded-radius-sm flex items-center justify-center text-sm">
              M
            </div>
            Mello Git
          </div>
          <div className="flex-1 flex items-center gap-2 min-w-0">
            <input
              id="repo-path"
              className="flex-1 min-w-0 px-3 py-2 bg-bg-input border border-border rounded-radius-sm text-text text-sm placeholder:text-text-muted focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
              type="text"
              value={repoPath ?? ""}
              onChange={(e) => setRepoPath(e.target.value)}
              placeholder="/path/to/your/repo"
              onKeyDown={(e) => e.key === "Enter" && handleOpen()}
            />
            <button
              type="button"
              className="px-4 py-2 bg-gradient-to-b from-accent to-accent-dim text-[#1a1510] font-medium text-sm rounded-radius-sm transition-all hover:shadow-lg hover:shadow-accent/35 active:scale-[0.98]"
              onClick={handleOpen}
            >
              Open
            </button>
          </div>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-text-muted p-8 text-center">
          <div className="text-5xl opacity-60">📂</div>
          <p className="text-base max-w-md">Enter the path to a Git repository above and click Open to get started.</p>
          {openError && <p className="text-sm text-danger">{openError}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-bg">
      <header className="flex-shrink-0 flex items-center gap-4 px-5 py-3 bg-bg-card border-b border-border">
        <div className="flex items-center gap-2 font-semibold text-xl text-text tracking-tight">
          <div className="w-7 h-7 bg-gradient-to-br from-accent to-accent-dim rounded-radius-sm flex items-center justify-center text-sm">
            M
          </div>
          Mello Git
        </div>
        <div className="flex-1 flex items-center gap-2 min-w-0">
          <input
            id="repo-path"
            className="flex-1 min-w-0 px-3 py-2 bg-bg-input border border-border rounded-radius-sm text-text text-sm placeholder:text-text-muted focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            type="text"
            value={repoPath ?? ""}
            onChange={(e) => setRepoPath(e.target.value)}
            placeholder="/path/to/repo"
            onKeyDown={(e) => e.key === "Enter" && handleOpen()}
          />
          <button
            type="button"
            className="px-4 py-2 bg-gradient-to-b from-accent to-accent-dim text-[#1a1510] font-medium text-sm rounded-radius-sm transition-all hover:shadow-lg hover:shadow-accent/35 active:scale-[0.98]"
            onClick={handleOpen}
          >
            Open
          </button>
        </div>
        {openError && <span className="text-sm text-danger">{openError}</span>}
      </header>

      <div className="flex-1 flex min-h-0">
        <aside className="w-60 flex-shrink-0 bg-bg-card border-r border-border flex flex-col overflow-hidden">
          <div className="p-3 border-b border-border">
            <div className="text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-2">Branch</div>
            <div className="flex items-center gap-2 px-2.5 py-2 bg-accent/12 rounded-radius-sm text-sm font-medium text-accent">
              <span>●</span>
              {status?.branch ?? "—"}
            </div>
            {branches.length > 1 && (
              <div className="flex flex-col gap-0.5 max-h-30 overflow-y-auto mt-2">
                {branches.slice(0, 8).map((b) => (
                  <div key={b} className="px-2.5 py-1.5 rounded-md text-sm text-text-muted">
                    {b}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="flex-1 flex flex-col min-h-0 p-3">
            <div className="text-[0.7rem] font-semibold uppercase tracking-wider text-text-muted mb-2">
              Recent commits
            </div>
            <div className="flex-1 overflow-y-auto flex flex-col gap-0.5 px-2 pb-2">
              {log.map((entry) => (
                <div
                  key={entry.hash}
                  className="px-2.5 py-2 rounded-md text-xs text-text-muted cursor-default border border-transparent hover:bg-bg-input hover:text-text transition-colors"
                  title={entry.msg}
                >
                  <span className="font-mono text-accent mr-2">{entry.hash}</span>
                  <span className="text-text whitespace-nowrap overflow-hidden text-ellipsis block">{entry.msg}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {status?.error ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 text-text-muted p-8 text-center">
              <p className="text-sm text-danger">{status.error}</p>
            </div>
          ) : (
            <>
              {/* Tabs for Graph/Changes view */}
              <div className="flex-shrink-0 flex items-center gap-2 px-5 pt-4 border-b border-border">
                <button
                  onClick={() => setShowGraph(true)}
                  className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                    showGraph
                      ? "bg-bg-card text-accent border-t border-l border-r border-border"
                      : "text-text-muted hover:text-text"
                  }`}
                >
                  Graph
                </button>
                <button
                  onClick={() => setShowGraph(false)}
                  className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                    !showGraph
                      ? "bg-bg-card text-accent border-t border-l border-r border-border"
                      : "text-text-muted hover:text-text"
                  }`}
                >
                  Changes
                </button>
              </div>

              {showGraph ? (
                <div className="flex-1 min-h-0">
                  <GitGraph data={graphData} />
                </div>
              ) : (
                <>
                  <section className="flex-shrink-0 px-5 py-4 border-b border-border">
                    <div className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-2.5">
                      Changed files
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {status?.changedFiles?.length ? (
                        status.changedFiles.map((f) => (
                          <button
                            key={f.path}
                            type="button"
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm cursor-pointer border transition-all ${
                              selectedFile === f.path
                                ? "border-accent bg-accent/15"
                                : "border-border bg-bg-input hover:border-accent hover:bg-accent/8"
                            }`}
                            onClick={() => handleFileClick(f.path)}
                          >
                            <span
                              className={`text-[0.7rem] font-semibold px-1.5 py-0.5 rounded ${statusBadgeClass(
                                f.status
                              )}`}
                            >
                              {statusLabel(f.status)}
                            </span>
                            <span className="text-text">{f.path}</span>
                          </button>
                        ))
                      ) : (
                        <span className="text-sm text-text-muted">No changes</span>
                      )}
                    </div>
                  </section>

                  <section className="flex-1 min-h-0 flex flex-col px-5 pb-4">
                    {selectedFile && (
                      <div className="mb-2">
                        <button
                          type="button"
                          className="px-3 py-1.5 text-sm bg-transparent text-text-muted hover:bg-bg-input hover:text-text rounded-radius-sm transition-colors"
                          onClick={() => {
                            const f = status?.changedFiles?.find((x) => x.path === selectedFile);
                            if (f) handleStage(f.path, f.staged);
                          }}
                        >
                          {status?.changedFiles?.find((x) => x.path === selectedFile)?.staged ? "Unstage" : "Stage"}
                        </button>
                      </div>
                    )}
                    {selectedFile ? (
                      <div className="flex-1 min-h-[120px] p-4 bg-[#0f0e12] rounded-radius border border-border font-mono text-xs leading-relaxed overflow-auto whitespace-pre mb-4">
                        {renderDiff(diff || "No diff")}
                      </div>
                    ) : (
                      <div className="flex-1 flex items-center justify-center text-text-muted text-sm bg-bg-card rounded-radius border border-dashed border-border mb-4">
                        Select a file to view diff
                      </div>
                    )}

                    <div className="flex-shrink-0">
                      <div className="flex flex-col gap-2.5">
                        <textarea
                          className="w-full min-h-[72px] px-4 py-3 bg-bg-input border border-border rounded-radius-sm text-text text-sm resize-y placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors"
                          placeholder="Commit message..."
                          value={commitMsg}
                          onChange={(e) => setCommitMsg(e.target.value)}
                        />
                        <div className="flex gap-2 items-center">
                          <button
                            type="button"
                            className="px-4 py-2 bg-gradient-to-b from-accent to-accent-dim text-[#1a1510] font-medium text-sm rounded-radius-sm transition-all hover:shadow-lg hover:shadow-accent/35 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                            onClick={handleCommit}
                            disabled={!hasStaged}
                            title={!hasStaged ? "Stage some files first" : ""}
                          >
                            {commitSuccess ? "Committed!" : "Commit"}
                          </button>
                          {commitError && <span className="text-sm text-danger">{commitError}</span>}
                        </div>
                      </div>
                    </div>
                  </section>
                </>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
