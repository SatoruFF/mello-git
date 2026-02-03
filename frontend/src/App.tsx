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
} from "../wailsjs/go/main/App";
import type { main } from "../wailsjs/go/models";
import "./App.css";
import "./style.css";

function statusBadgeClass(status: string): string {
  const s = (status || "").trim();
  if (s === "??" || s.includes("?")) return "status-untracked";
  if (s.includes("M")) return "status-M";
  if (s.includes("A")) return "status-A";
  if (s.includes("D")) return "status-D";
  return "status-untracked";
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
      return <div key={i} className="line-add">{line}</div>;
    }
    if (line.startsWith("-") && !line.startsWith("---")) {
      return <div key={i} className="line-del">{line}</div>;
    }
    return <div key={i}>{line}</div>;
  });
}

function App() {
  const [repoPath, setRepoPath] = useState("");
  const [openError, setOpenError] = useState("");
  const [status, setStatus] = useState<main.GitStatus | null>(null);
  const [branches, setBranches] = useState<string[]>([]);
  const [log, setLog] = useState<main.GetLogEntry[]>([]);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [diff, setDiff] = useState("");
  const [commitMsg, setCommitMsg] = useState("");
  const [commitError, setCommitError] = useState("");
  const [commitSuccess, setCommitSuccess] = useState(false);

  const refresh = useCallback(async () => {
    const path = await GetRepoPath();
    setRepoPath(path);
    if (!path) {
      setStatus(null);
      setBranches([]);
      setLog([]);
      setSelectedFile(null);
      setDiff("");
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
  }, [selectedFile]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleOpen = async () => {
    const path = (document.getElementById("repo-path") as HTMLInputElement)?.value?.trim() || repoPath;
    setOpenError("");
    const err = await OpenRepo(path);
    if (err) {
      setOpenError(err);
      return;
    }
    setRepoPath(path);
    refresh();
  };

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
      <div className="app">
        <header className="header">
          <div className="logo">
            <div className="logo-icon">M</div>
            Mello Git
          </div>
          <div className="repo-row">
            <input
              id="repo-path"
              className="repo-input"
              type="text"
              placeholder="/path/to/your/repo"
              onKeyDown={(e) => e.key === "Enter" && handleOpen()}
            />
            <button type="button" className="btn btn-primary" onClick={handleOpen}>
              Open
            </button>
          </div>
        </header>
        <div className="empty-state">
          <div className="icon">📂</div>
          <p>Enter the path to a Git repository above and click Open to get started.</p>
          {openError && <p className="error-msg">{openError}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <div className="logo">
          <div className="logo-icon">M</div>
          Mello Git
        </div>
        <div className="repo-row">
          <input
            id="repo-path"
            className="repo-input"
            type="text"
            value={repoPath}
            onChange={(e) => setRepoPath(e.target.value)}
            placeholder="/path/to/repo"
            onKeyDown={(e) => e.key === "Enter" && handleOpen()}
          />
          <button type="button" className="btn btn-primary" onClick={handleOpen}>
            Open
          </button>
        </div>
        {openError && <span className="error-msg">{openError}</span>}
      </header>

      <div className="main-wrap">
        <aside className="sidebar">
          <div className="sidebar-section">
            <div className="sidebar-title">Branch</div>
            <div className="branch-current">
              <span>●</span>
              {status?.branch ?? "—"}
            </div>
            {branches.length > 1 && (
              <div className="branch-list">
                {branches.slice(0, 8).map((b) => (
                  <div key={b} className="branch-item">
                    {b}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="sidebar-section" style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
            <div className="sidebar-title">Recent commits</div>
            <div className="log-list">
              {log.map((entry) => (
                <div key={entry.hash} className="log-item" title={entry.msg}>
                  <span className="hash">{entry.hash}</span>
                  <span className="msg">{entry.msg}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <main className="content">
          {status?.error ? (
            <div className="empty-state">
              <p className="error-msg">{status.error}</p>
            </div>
          ) : (
            <>
              <section className="files-section">
                <div className="files-title">Changed files</div>
                <div className="files-list">
                  {status?.changedFiles?.length ? (
                    status.changedFiles.map((f) => (
                      <button
                        key={f.path}
                        type="button"
                        className={`file-chip ${selectedFile === f.path ? "active" : ""}`}
                        onClick={() => handleFileClick(f.path)}
                      >
                        <span className={`status-badge ${statusBadgeClass(f.status)}`}>
                          {statusLabel(f.status)}
                        </span>
                        {f.path}
                      </button>
                    ))
                  ) : (
                    <span className="text-muted" style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
                      No changes
                    </span>
                  )}
                </div>
              </section>

              <section className="diff-section">
                {selectedFile && (
                  <div className="commit-actions" style={{ marginBottom: "0.5rem" }}>
                    <button
                      type="button"
                      className="btn btn-ghost"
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
                  <div className="diff-box">{renderDiff(diff || "No diff")}</div>
                ) : (
                  <div className="diff-placeholder">
                    Select a file to view diff
                  </div>
                )}

                <div className="commit-section">
                  <div className="commit-form">
                    <textarea
                      className="commit-textarea"
                      placeholder="Commit message..."
                      value={commitMsg}
                      onChange={(e) => setCommitMsg(e.target.value)}
                    />
                    <div className="commit-actions">
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleCommit}
                        disabled={!hasStaged}
                        title={!hasStaged ? "Stage some files first" : ""}
                      >
                        {commitSuccess ? "Committed!" : "Commit"}
                      </button>
                      {commitError && <span className="error-msg">{commitError}</span>}
                    </div>
                  </div>
                </div>
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
