package main

import (
	"context"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
)

// App struct
type App struct {
	repoPath string
}

// NewApp creates a new App application struct
func NewApp() *App {
	return &App{}
}

// startup is called when the app starts (required by Wails)
func (a *App) startup(ctx context.Context) {
	_ = ctx
}

// OpenRepo opens a git repository by path. Returns error message or empty string.
func (a *App) OpenRepo(path string) string {
	path = strings.TrimSpace(path)
	if path == "" {
		return "Path is empty"
	}
	abs, err := filepath.Abs(path)
	if err != nil {
		return err.Error()
	}
	info, err := os.Stat(abs)
	if err != nil {
		return err.Error()
	}
	if !info.IsDir() {
		return "Not a directory"
	}
	// Check .git exists
	if _, err := os.Stat(filepath.Join(abs, ".git")); err != nil {
		return "Not a git repository"
	}
	a.repoPath = abs
	return ""
}

// GetRepoPath returns current repo path or empty
func (a *App) GetRepoPath() string {
	return a.repoPath
}

func (a *App) git(args ...string) (string, error) {
	if a.repoPath == "" {
		return "", fmt.Errorf("no repository open")
	}
	cmd := exec.Command("git", args...)
	cmd.Dir = a.repoPath
	out, err := cmd.CombinedOutput()
	return strings.TrimSpace(string(out)), err
}

// GitStatusItem represents one file in status
type GitStatusItem struct {
	Path   string `json:"path"`
	Status string `json:"status"` // M, A, D, ??, etc.
	Staged bool   `json:"staged"`
}

// GitStatus holds branch and changed files
type GitStatus struct {
	Branch       string         `json:"branch"`
	ChangedFiles []GitStatusItem `json:"changedFiles"`
	Error        string         `json:"error,omitempty"`
}

// GetStatus returns current branch and list of changed files
func (a *App) GetStatus() GitStatus {
	if a.repoPath == "" {
		return GitStatus{Error: "No repository open"}
	}
	out, err := a.git("status", "--porcelain", "-b")
	if err != nil {
		return GitStatus{Error: err.Error()}
	}
	lines := strings.Split(out, "\n")
	var status GitStatus
	for i, line := range lines {
		if line == "" {
			continue
		}
		if i == 0 && strings.HasPrefix(line, "## ") {
			// branch line: ## main...origin/main
			parts := strings.SplitN(line[3:], "...", 2)
			status.Branch = strings.TrimSpace(parts[0])
			continue
		}
		// porcelain: XY path (e.g. " M file" or "?? file")
		if len(line) >= 4 {
			x := line[0:1]
			y := line[1:2]
			path := strings.TrimSpace(line[3:])
			if path == "" {
				continue
			}
			// handle "renamed" style: "R  old -> new"
			if strings.Contains(path, " -> ") {
				path = strings.Split(path, " -> ")[1]
			}
			staged := x != " " && x != "?"
			status.ChangedFiles = append(status.ChangedFiles, GitStatusItem{
				Path:   path,
				Status: strings.TrimSpace(x + y),
				Staged: staged,
			})
		}
	}
	return status
}

// GetBranches returns list of branch names (current first)
func (a *App) GetBranches() ([]string, error) {
	if a.repoPath == "" {
		return nil, fmt.Errorf("no repository open")
	}
	out, err := a.git("branch", "--format=%(refname:short)")
	if err != nil {
		return nil, err
	}
	if out == "" {
		return []string{}, nil
	}
	return strings.Split(out, "\n"), nil
}

// GetLogEntry is one commit in log
type GetLogEntry struct {
	Hash   string `json:"hash"`
	Msg    string `json:"msg"`
	Author string `json:"author"`
	Date   string `json:"date"`
}

// GetLog returns last n commits
func (a *App) GetLog(n int) ([]GetLogEntry, error) {
	if a.repoPath == "" {
		return nil, fmt.Errorf("no repository open")
	}
	if n <= 0 {
		n = 20
	}
	out, err := a.git("log", "-n", fmt.Sprintf("%d", n), "--format=%H%x00%s%x00%an%x00%ci")
	if err != nil {
		return nil, err
	}
	var entries []GetLogEntry
	for _, line := range strings.Split(out, "\n") {
		parts := strings.Split(line, "\x00")
		if len(parts) >= 4 {
			entries = append(entries, GetLogEntry{
				Hash:   parts[0][:7],
				Msg:    parts[1],
				Author: parts[2],
				Date:   parts[3][:10],
			})
		}
	}
	return entries, nil
}

// GetDiff returns diff for path (or full diff if path empty)
func (a *App) GetDiff(path string) (string, error) {
	if a.repoPath == "" {
		return "", fmt.Errorf("no repository open")
	}
	args := []string{"diff"}
	if path != "" {
		args = append(args, "--", path)
	}
	return a.git(args...)
}

// StageFile stages a file
func (a *App) StageFile(path string) (string, error) {
	if a.repoPath == "" {
		return "", fmt.Errorf("no repository open")
	}
	return a.git("add", path)
}

// UnstageFile unstages a file
func (a *App) UnstageFile(path string) (string, error) {
	if a.repoPath == "" {
		return "", fmt.Errorf("no repository open")
	}
	return a.git("restore", "--staged", path)
}

// Commit creates a commit with the given message
func (a *App) Commit(message string) (string, error) {
	if a.repoPath == "" {
		return "", fmt.Errorf("no repository open")
	}
	message = strings.TrimSpace(message)
	if message == "" {
		return "", fmt.Errorf("commit message is empty")
	}
	return a.git("commit", "-m", message)
}
