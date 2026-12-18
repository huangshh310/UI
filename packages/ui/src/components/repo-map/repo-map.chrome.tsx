"use client";

import { AlertTriangle, ChevronLeft, Folder, GitBranch, Search, X } from "lucide-react";
import type { CSSProperties } from "react";
import type { EnrichedRepoFile, ResolvedAgent } from "./repo-map.layout.js";
import { AgentPixelMark } from "./repo-map.tile.js";
import type { RepoMapStatusFilter, RepoMapWeightMode } from "./repo-map.types.js";

const WEIGHT_LABELS: Record<RepoMapWeightMode, string> = {
  lines: "行数",
  churn: "改动量",
  tokens: "Tokens",
};
const FILTER_LABELS: Array<{ key: RepoMapStatusFilter; label: string }> = [
  { key: "all", label: "全部" },
  { key: "changed", label: "已变更" },
  { key: "active", label: "活动中" },
  { key: "conflict", label: "冲突" },
];

function AgentChipsBar({
  agents,
  selectedAgentId,
  onToggleAgent,
}: {
  agents: readonly ResolvedAgent[];
  selectedAgentId: string | null;
  onToggleAgent: (id: string) => void;
}) {
  if (agents.length === 0) return null;
  return (
    <fieldset data-slot="repo-map-agents" aria-label="参与智能体">
      {agents.map((agent) => {
        const active = selectedAgentId === agent.id;
        return (
          <button
            key={agent.id}
            type="button"
            data-slot="repo-map-agent"
            data-dim={selectedAgentId !== null && !active ? "true" : undefined}
            aria-pressed={active}
            aria-label={`${agent.name}，涉及 ${agent.touchedCount} 个文件`}
            style={{ "--rpm-c": agent.resolvedColor } as CSSProperties}
            onClick={() => onToggleAgent(agent.id)}
          >
            <AgentPixelMark
              seed={agent.id}
              color={agent.resolvedColor}
              busy={Boolean(agent.file && agent.actionType === "edit")}
            />
            <span>{agent.name}</span>
            <span data-slot="repo-map-agent-count">{agent.touchedCount}</span>
          </button>
        );
      })}
    </fieldset>
  );
}

interface RepoMapHeaderProps {
  titleId: string;
  title: string;
  branch?: string;
  changedCount: number;
  totalCount: number;
  conflictCount: number;
  agents: readonly ResolvedAgent[];
  selectedAgentId: string | null;
  onToggleAgent: (id: string) => void;
}

export function RepoMapHeader(props: RepoMapHeaderProps) {
  return (
    <header data-slot="repo-map-bar">
      <div data-slot="repo-map-top">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 font-medium"
            style={{ color: "var(--rpm-strong)" }}
          >
            <Folder className="size-4 shrink-0" style={{ color: "#3b82f6" }} aria-hidden="true" />
            <span id={props.titleId} className="truncate">
              {props.title}
            </span>
          </span>
          {props.branch && (
            <span data-slot="repo-map-branch">
              <GitBranch className="size-3 shrink-0" aria-hidden="true" />
              <span className="truncate">{props.branch}</span>
            </span>
          )}
          {props.conflictCount > 0 && (
            <span data-slot="repo-map-conflict-pill" data-testid="repo-map-conflict">
              <AlertTriangle className="size-3 shrink-0" aria-hidden="true" />
              <span>{props.conflictCount} 处冲突</span>
            </span>
          )}
        </div>
        <span className="text-[12px]" style={{ color: "var(--rpm-muted)" }}>
          <b style={{ color: "var(--rpm-strong)", fontWeight: 500 }}>{props.changedCount}</b> /{" "}
          {props.totalCount} 个文件已变更
        </span>
      </div>
      <AgentChipsBar
        agents={props.agents}
        selectedAgentId={props.selectedAgentId}
        onToggleAgent={props.onToggleAgent}
      />
    </header>
  );
}

function SearchBox({
  query,
  onQueryChange,
}: {
  query: string;
  onQueryChange: (q: string) => void;
}) {
  return (
    <label data-slot="repo-map-search" aria-label="搜索文件路径">
      <Search className="size-3.5 shrink-0" aria-hidden="true" />
      <input
        type="text"
        placeholder="筛选路径..."
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
      />
      {query && (
        <button
          type="button"
          aria-label="清空搜索"
          onClick={() => onQueryChange("")}
          className="cursor-pointer border-0 bg-transparent p-0 text-current"
        >
          <X className="size-3" />
        </button>
      )}
    </label>
  );
}

interface SearchFilterProps {
  searchable: boolean;
  query: string;
  onQueryChange: (q: string) => void;
  filterable: boolean;
  statusFilter: RepoMapStatusFilter;
  onStatusFilterChange: (next: RepoMapStatusFilter) => void;
  drilledFolder: string | null;
  onClearDrill: () => void;
}

function SearchAndFilterGroup(props: SearchFilterProps) {
  return (
    <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
      {props.drilledFolder && (
        <button
          type="button"
          onClick={props.onClearDrill}
          className="inline-flex h-[26px] cursor-pointer items-center gap-1 rounded-[7px] border-0 px-2 text-[11.5px] font-medium"
          style={{ background: "var(--rpm-subtle)", color: "var(--rpm-strong)" }}
        >
          <ChevronLeft className="size-3.5" aria-hidden="true" />
          <span>返回全仓 · {props.drilledFolder}</span>
        </button>
      )}
      {props.searchable && <SearchBox query={props.query} onQueryChange={props.onQueryChange} />}
      {props.filterable && (
        <fieldset data-slot="repo-map-seg" aria-label="文件状态筛选">
          {FILTER_LABELS.map((item) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={props.statusFilter === item.key}
              onClick={() => props.onStatusFilterChange(item.key)}
            >
              {item.label}
            </button>
          ))}
        </fieldset>
      )}
    </div>
  );
}

function WeightAndDepthGroup(props: {
  weightModes?: readonly RepoMapWeightMode[];
  weightMode: RepoMapWeightMode;
  onWeightModeChange: (next: RepoMapWeightMode) => void;
  depthOptions?: readonly number[];
  depth: number;
  onDepthChange: (next: number) => void;
}) {
  return (
    <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
      {props.weightModes && props.weightModes.length > 1 && (
        <fieldset data-slot="repo-map-seg" aria-label="面积权重维度">
          {props.weightModes.map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={props.weightMode === mode}
              onClick={() => props.onWeightModeChange(mode)}
            >
              {WEIGHT_LABELS[mode]}
            </button>
          ))}
        </fieldset>
      )}
      {props.depthOptions && props.depthOptions.length > 1 && (
        <fieldset data-slot="repo-map-seg" aria-label="目录聚合层级">
          {props.depthOptions.map((lvl) => (
            <button
              key={lvl}
              type="button"
              aria-pressed={props.depth === lvl}
              onClick={() => props.onDepthChange(lvl)}
            >
              {lvl} 级
            </button>
          ))}
        </fieldset>
      )}
    </div>
  );
}

interface RepoMapExtBarProps {
  searchable: boolean;
  query: string;
  onQueryChange: (q: string) => void;
  filterable: boolean;
  statusFilter: RepoMapStatusFilter;
  onStatusFilterChange: (next: RepoMapStatusFilter) => void;
  weightModes?: readonly RepoMapWeightMode[];
  weightMode: RepoMapWeightMode;
  onWeightModeChange: (next: RepoMapWeightMode) => void;
  depthOptions?: readonly number[];
  depth: number;
  onDepthChange: (next: number) => void;
  drilledFolder: string | null;
  onClearDrill: () => void;
}

export function RepoMapExtBar(props: RepoMapExtBarProps) {
  const hasWeight = Boolean(props.weightModes && props.weightModes.length > 1);
  const hasDepth = Boolean(props.depthOptions && props.depthOptions.length > 1);
  if (!props.searchable && !props.filterable && !hasWeight && !hasDepth && !props.drilledFolder)
    return null;
  return (
    <div data-slot="repo-map-ext">
      <SearchAndFilterGroup {...props} />
      <WeightAndDepthGroup {...props} />
    </div>
  );
}

export function RepoMapInspector({
  file,
  onClose,
}: {
  file: EnrichedRepoFile | null;
  onClose: () => void;
}) {
  if (!file) return null;
  return (
    <div data-slot="repo-map-inspector" data-testid="repo-map-inspector">
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1">
        <span className="font-mono text-[12px] font-medium" style={{ color: "var(--rpm-strong)" }}>
          {file.file.path}
        </span>
        <span style={{ color: "var(--rpm-muted)" }}>
          {file.file.lines} 行{file.file.tokens ? ` · ${file.file.tokens} tokens` : ""}
        </span>
        {file.changed && (
          <span className="inline-flex items-center gap-1.5 text-[11.5px]">
            <span style={{ color: "var(--rpm-add)" }}>+{file.totalAdded}</span>
            <span style={{ color: "var(--rpm-del)" }}>−{file.totalRemoved}</span>
          </span>
        )}
        {file.activeAgents.map((a) => (
          <span
            key={a.id}
            className="inline-flex items-center gap-1 text-[11.5px]"
            style={{ color: "var(--rpm-muted)" }}
          >
            <AgentPixelMark seed={a.id} color={a.resolvedColor} busy={a.actionType === "edit"} />
            <span>
              {a.name}（{a.actionType === "edit" ? "编辑中" : "读取中"}
              {a.task ? `：${a.task}` : ""}）
            </span>
          </span>
        ))}
      </div>
      <button
        type="button"
        aria-label="关闭文件详情"
        onClick={onClose}
        className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent"
        style={{ color: "var(--rpm-muted)" }}
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}
