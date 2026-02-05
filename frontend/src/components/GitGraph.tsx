import { useEffect, useMemo, useState, useCallback } from "react";
import ReactFlow, {
  Node,
  Edge,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  ConnectionMode,
  MarkerType,
  Position,
  EdgeProps,
  BaseEdge,
} from "reactflow";
import "reactflow/dist/style.css";
import type { main } from "../../wailsjs/go/models";

interface GraphCommit {
  hash: string;
  shortHash: string;
  msg: string;
  author: string;
  date: string;
  parents: string[];
  branch?: string;
  isHead: boolean;
}

interface GraphData {
  commits: GraphCommit[];
  branches: string[];
}

const BRANCH_COLORS = [
  "#e8a84a",
  "#6bcf7f",
  "#7a9eff",
  "#e07a7a",
  "#c4923d",
  "#a78bfa",
  "#fb7185",
  "#34d399",
  "#60a5fa",
  "#f59e0b",
  "#f472b6",
  "#a3e635",
];

const NODE_SIZE = 20;
const COLUMN_WIDTH = 50;
const ROW_HEIGHT = 60;

// Generate avatar color from author name
function getAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % BRANCH_COLORS.length;
  return BRANCH_COLORS[index];
}

// Get initials from author name
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}

// GitKraken-style commit node with avatar and info
function CommitNode({ data, selected }: { data: any; selected: boolean }) {
  const { commit, branchColor, isHead } = data;
  const avatarColor = getAvatarColor(commit.author);
  const initials = getInitials(commit.author);

  return (
    <div className="relative flex flex-col items-center group">
      {/* Commit circle with avatar */}
      <div
        className={`relative rounded-full border-2 transition-all duration-200 ${
          selected ? "ring-2 ring-offset-2 ring-offset-bg-card scale-125 z-20" : "hover:scale-110 z-10"
        }`}
        style={{
          width: NODE_SIZE,
          height: NODE_SIZE,
          backgroundColor: avatarColor,
          borderColor: branchColor,
          borderWidth: isHead ? "3px" : "2px",
          boxShadow: selected
            ? `0 0 12px ${branchColor}, 0 0 6px ${branchColor}80`
            : isHead
            ? `0 0 8px ${branchColor}80`
            : "0 2px 4px rgba(0,0,0,0.4)",
          cursor: "pointer",
        }}
        title={`${commit.shortHash}: ${commit.msg}`}
      >
        {/* Avatar initials */}
        <div
          className="absolute inset-0 flex items-center justify-center text-[8px] font-bold text-white"
          style={{
            textShadow: "0 1px 2px rgba(0,0,0,0.5)",
          }}
        >
          {initials}
        </div>
      </div>

      {/* HEAD indicator */}
      {isHead && (
        <div
          className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full border-2 border-bg-card z-30"
          style={{
            backgroundColor: branchColor,
            boxShadow: `0 0 6px ${branchColor}`,
          }}
        />
      )}

      {/* Commit info tooltip on hover */}
      <div className="absolute top-6 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 whitespace-nowrap">
        <div className="bg-bg-input/95 backdrop-blur-sm border border-border rounded-lg px-2 py-1.5 shadow-xl text-xs">
          <div className="font-mono text-accent font-semibold mb-0.5">{commit.shortHash}</div>
          <div className="text-text text-[10px] max-w-[200px] truncate">{commit.msg}</div>
          <div className="text-text-muted text-[10px] mt-0.5">{commit.author}</div>
        </div>
      </div>
    </div>
  );
}

// Custom edge for GitKraken-style: vertical lines with horizontal merges
function GitKrakenEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  data,
}: EdgeProps) {
  const { isMerge, branchColor } = data || {};
  const strokeColor = branchColor || style.stroke || "#8a8694";
  const strokeWidth = style.strokeWidth || 3;
  const opacity = style.opacity !== undefined ? style.opacity : 1;

  // Calculate if this is a merge (different columns) or same column
  const isDifferentColumn = Math.abs(sourceX - targetX) > 5;
  const isMergeEdge = isMerge || isDifferentColumn;

  // For merges or different columns: L-shaped path (horizontal then vertical)
  // For same column: straight vertical line
  let edgePath = "";

  if (isMergeEdge) {
    // Merge: go down a bit, then horizontal, then down to target
    const horizontalY = sourceY + (targetY - sourceY) * 0.4; // 40% down for horizontal segment
    edgePath = `M ${sourceX} ${sourceY} L ${sourceX} ${horizontalY} L ${targetX} ${horizontalY} L ${targetX} ${targetY}`;
  } else {
    // Straight vertical line for same column
    edgePath = `M ${sourceX} ${sourceY} L ${targetX} ${targetY}`;
  }

  return (
    <BaseEdge
      id={id}
      path={edgePath}
      markerEnd={markerEnd}
      style={{
        stroke: strokeColor,
        strokeWidth: strokeWidth,
        opacity: opacity,
        fill: "none",
      }}
    />
  );
}

const nodeTypes = {
  commit: CommitNode,
};

const edgeTypes = {
  gitkraken: GitKrakenEdge,
};

export default function GitGraph({ data }: { data: GraphData }) {
  const [selectedCommit, setSelectedCommit] = useState<GraphCommit | null>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // Build branch color map
  const branchColors = useMemo(() => {
    const colors = new Map<string, string>();
    let colorIndex = 0;
    (data.branches ?? []).forEach((branch) => {
      if (!colors.has(branch)) {
        colors.set(branch, BRANCH_COLORS[colorIndex % BRANCH_COLORS.length]);
        colorIndex++;
      }
    });
    return colors;
  }, [data.branches]);

  const getBranchColor = useCallback(
    (branch: string | undefined): string => {
      if (!branch) return "#8a8694";
      return branchColors.get(branch) || "#8a8694";
    },
    [branchColors]
  );

  // GitKraken-style layout algorithm
  useEffect(() => {
    if (!data.commits || data.commits.length === 0) {
      setNodes([]);
      setEdges([]);
      return;
    }

    // Build commit map
    const commitMap = new Map<string, GraphCommit>();
    data.commits.forEach((c) => {
      commitMap.set(c.hash, c);
      commitMap.set(c.shortHash, c);
    });

    // Assign columns using improved GitKraken algorithm
    const commitToColumn = new Map<string, number>();
    const columnUsage = new Map<number, number>();
    const branchToColumn = new Map<string, number>();

    const getColumnForBranch = (branch: string | undefined): number => {
      if (!branch) return 0;

      if (branchToColumn.has(branch)) {
        return branchToColumn.get(branch)!;
      }

      let col = 0;
      while (columnUsage.has(col)) {
        col++;
      }
      branchToColumn.set(branch, col);
      return col;
    };

    // Process commits from newest to oldest
    data.commits.forEach((commit, rowIndex) => {
      const hash = commit.hash;
      if (commitToColumn.has(hash)) return;

      const parents = commit.parents ?? [];
      let col: number;

      if (parents.length === 0) {
        // Root commit
        col = getColumnForBranch(commit.branch);
      } else if (parents.length === 1) {
        // Linear commit - follow parent's column
        const parentHash = parents[0];
        const parentCommit = commitMap.get(parentHash);
        if (parentCommit && commitToColumn.has(parentCommit.hash)) {
          col = commitToColumn.get(parentCommit.hash)!;
        } else {
          col = getColumnForBranch(commit.branch);
        }
      } else {
        // Merge commit - use first parent's column
        const firstParentHash = parents[0];
        const firstParentCommit = commitMap.get(firstParentHash);
        if (firstParentCommit && commitToColumn.has(firstParentCommit.hash)) {
          col = commitToColumn.get(firstParentCommit.hash)!;
        } else {
          col = getColumnForBranch(commit.branch);
        }
      }

      commitToColumn.set(hash, col);
      columnUsage.set(col, rowIndex);
    });

    // Create ReactFlow nodes - with avatars
    const flowNodes: Node[] = data.commits.map((commit, index) => {
      const hash = commit.hash;
      const col = commitToColumn.get(hash) || 0;
      const branchColor = getBranchColor(commit.branch);
      const isSelected = selectedCommit?.hash === commit.hash;

      return {
        id: hash,
        type: "commit",
        position: {
          x: 50 + col * COLUMN_WIDTH,
          y: 30 + index * ROW_HEIGHT,
        },
        data: {
          commit,
          branchColor,
          isSelected,
          isHead: commit.isHead,
        },
        style: {
          width: NODE_SIZE,
          height: NODE_SIZE,
        },
        selected: isSelected,
      };
    });

    // Create edges - GitKraken style
    const flowEdges: Edge[] = [];
    const nodeMap = new Map<string, Node>();
    flowNodes.forEach((node) => {
      nodeMap.set(node.id, node);
    });

    data.commits.forEach((commit) => {
      const parents = commit.parents ?? [];
      if (parents.length === 0) return;

      const sourceNode = nodeMap.get(commit.hash);
      if (!sourceNode) return;

      const sourceCol = commitToColumn.get(commit.hash) || 0;

      parents.forEach((parentHash, parentIdx) => {
        const targetNode = nodeMap.get(parentHash);
        if (!targetNode) return;

        const isFirstParent = parentIdx === 0;
        const branchColor = getBranchColor(commit.branch);
        const targetCol = commitToColumn.get(parentHash) || 0;
        const isMerge = parents.length > 1 && !isFirstParent;
        const isDifferentColumn = sourceCol !== targetCol;

        flowEdges.push({
          id: `edge-${commit.hash}-${parentHash}-${parentIdx}`,
          source: commit.hash,
          target: parentHash,
          sourceHandle: Position.Bottom,
          targetHandle: Position.Top,
          type: "gitkraken",
          animated: false,
          data: {
            isMerge: isMerge || isDifferentColumn,
            branchColor,
          },
          style: {
            stroke: branchColor,
            strokeWidth: isFirstParent && !isDifferentColumn ? 4 : 3,
            opacity: isFirstParent ? 1 : 0.85,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: branchColor,
            width: 16,
            height: 16,
          },
        });
      });
    });

    setNodes(flowNodes);
    setEdges(flowEdges);
  }, [data, selectedCommit, getBranchColor, setNodes, setEdges]);

  const onNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    const commit = node.data.commit as GraphCommit;
    setSelectedCommit(commit);
  }, []);

  if (!data.commits || data.commits.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-text-muted bg-bg-card rounded-radius">
        <div className="text-center">
          <div className="text-5xl mb-3">📊</div>
          <p className="text-lg font-semibold">No commits to display</p>
          <p className="text-sm text-text-muted mt-2">Open a Git repository to see the commit graph</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-bg-card rounded-radius relative overflow-hidden flex">
      {/* Graph area */}
      <div className="flex-1 relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          connectionMode={ConnectionMode.Loose}
          fitView
          fitViewOptions={{ padding: 0.2, maxZoom: 2, minZoom: 0.4 }}
          minZoom={0.3}
          maxZoom={4}
          defaultEdgeOptions={{
            type: "gitkraken",
            animated: false,
          }}
          style={{ background: "#16151a" }}
          proOptions={{ hideAttribution: true }}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={true}
          selectNodesOnDrag={false}
        >
          <Background color="#2d2c34" gap={16} size={1} />
          <Controls
            showInteractive={false}
            style={{
              backgroundColor: "#1e1d23",
              border: "1px solid #2d2c34",
            }}
          />
          <MiniMap
            nodeColor={(node) => {
              const branchColor = node.data?.branchColor || "#8a8694";
              return branchColor;
            }}
            maskColor="rgba(0, 0, 0, 0.7)"
            style={{
              backgroundColor: "#1e1d23",
              border: "1px solid #2d2c34",
            }}
            pannable
            zoomable
          />
        </ReactFlow>
      </div>

      {/* Commit list panel - GitKraken style */}
      <div className="w-80 border-l border-border bg-bg-input/50 overflow-y-auto">
        <div className="p-4 space-y-1">
          {data.commits.map((commit) => {
            const branchColor = getBranchColor(commit.branch);
            const avatarColor = getAvatarColor(commit.author);
            const initials = getInitials(commit.author);
            const isSelected = selectedCommit?.hash === commit.hash;

            return (
              <div
                key={commit.hash}
                className={`p-3 rounded-lg cursor-pointer transition-all ${
                  isSelected ? "bg-accent/20 border-2 border-accent" : "hover:bg-bg-input border-2 border-transparent"
                }`}
                onClick={() => setSelectedCommit(commit)}
              >
                <div className="flex items-start gap-3">
                  {/* Avatar */}
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                    style={{
                      backgroundColor: avatarColor,
                      boxShadow: `0 2px 4px rgba(0,0,0,0.3)`,
                    }}
                  >
                    {initials}
                  </div>

                  <div className="flex-1 min-w-0">
                    {/* Commit message */}
                    <div className="text-sm font-medium text-text mb-1 line-clamp-2 leading-snug">
                      {commit.msg || "No message"}
                    </div>

                    {/* Hash and branch */}
                    <div className="flex items-center gap-2 mb-1.5">
                      <code className="text-xs font-mono text-accent">{commit.shortHash}</code>
                      {commit.branch && (
                        <span
                          className="text-xs px-1.5 py-0.5 rounded font-medium"
                          style={{
                            backgroundColor: `${branchColor}25`,
                            color: branchColor,
                          }}
                        >
                          {commit.branch}
                        </span>
                      )}
                      {commit.isHead && (
                        <span className="text-xs px-1.5 py-0.5 bg-accent/20 text-accent rounded font-semibold">
                          HEAD
                        </span>
                      )}
                    </div>

                    {/* Author and date */}
                    <div className="text-xs text-text-muted flex items-center justify-between">
                      <span className="truncate">{commit.author}</span>
                      <span className="ml-2 font-mono">{commit.date}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Commit details panel - right side */}
      {selectedCommit && (
        <div className="absolute right-[21rem] top-6 w-80 bg-bg-input/98 backdrop-blur-md border border-border rounded-xl p-5 shadow-2xl max-h-[calc(100%-3rem)] overflow-y-auto z-10">
          <div className="space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-border/50">
              {/* Avatar */}
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                style={{
                  backgroundColor: getAvatarColor(selectedCommit.author),
                  boxShadow: `0 2px 6px rgba(0,0,0,0.4)`,
                }}
              >
                {getInitials(selectedCommit.author)}
              </div>
              <div className="flex-1">
                <code className="text-sm font-mono text-accent font-bold">{selectedCommit.shortHash}</code>
                {selectedCommit.isHead && (
                  <span className="text-xs px-2.5 py-1 bg-accent/20 text-accent rounded-full font-semibold ml-2">
                    HEAD
                  </span>
                )}
              </div>
            </div>
            <div className="text-base font-bold text-text leading-relaxed">{selectedCommit.msg}</div>
            <div className="text-sm text-text-muted space-y-2">
              <div className="flex items-center gap-2">
                <span className="opacity-70 font-medium">Author:</span>
                <span>{selectedCommit.author}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="opacity-70 font-medium">Date:</span>
                <span className="font-mono">{selectedCommit.date}</span>
              </div>
            </div>
            {selectedCommit.branch && (
              <div className="text-sm pt-2 border-t border-border/50">
                <span className="text-text-muted">Branch: </span>
                <span
                  className="text-accent font-semibold px-2 py-1 rounded"
                  style={{
                    backgroundColor: `${getBranchColor(selectedCommit.branch)}20`,
                    color: getBranchColor(selectedCommit.branch),
                  }}
                >
                  {selectedCommit.branch}
                </span>
              </div>
            )}
            {(selectedCommit.parents?.length ?? 0) > 0 && (
              <div className="text-sm pt-2 border-t border-border/50">
                <span className="text-text-muted">Parents: </span>
                <span className="text-text-muted font-mono">
                  {(selectedCommit.parents ?? []).map((p) => p.substring(0, 7)).join(", ")}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
