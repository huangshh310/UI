// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { AlertTriangle, ChevronLeft, Folder, GitBranch, Search, X } from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const repoMapStyles = `
[data-slot="repo-map"] {
  --rpm-bg: var(--ui-card, #ffffff); --rpm-panel: #f7f7f8; --rpm-tile: #f1f1f3;
  --rpm-tile-hover: #eaecef; --rpm-strong: rgba(0,0,0,0.88); --rpm-ink: rgba(0,0,0,0.84);
  --rpm-muted: rgba(0,0,0,0.46); --rpm-faint: rgba(0,0,0,0.32); --rpm-line: rgba(0,0,0,0.07);
  --rpm-hair: rgba(0,0,0,0.12); --rpm-subtle: rgba(0,0,0,0.04); --rpm-add: #1e8a4f;
  --rpm-del: #d92d20; --rpm-conflict: #f28a2e; --rpm-conflict-ink: #b25e00;
  --rpm-conflict-bg: rgba(242,138,46,0.14); --rpm-focus: rgba(0,96,226,0.75);
  --rpm-tip: rgba(18,18,20,0.95); --rpm-tip-text: #ffffff;
  --rpm-shadow: 0 0 0 0.5px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04);
  --rpm-shadow-pop: 0 0 0 0.5px rgba(0,0,0,0.1), 0 8px 24px -6px rgba(0,0,0,0.18);
  --rpm-height: 360px; --rpm-ease: cubic-bezier(0.22, 1, 0.36, 1);
  width: 100%; min-width: 0; background: transparent;
  font-size: 13px; line-height: 18px; color: var(--rpm-ink); font-variant-numeric: tabular-nums;
  container: matt-rpm / inline-size; text-align: left;
}
[data-slot="repo-map"][data-surface="classic"] {
  --rpm-panel: #f4f4f6; --rpm-tile: #ffffff; --rpm-tile-hover: #f7f8fa;
  border-radius: 20px; padding: 14px; background: var(--rpm-bg);
  box-shadow: 0 0 0 1px #ececec, 0 2px 8px rgba(0,0,0,0.05);
}
.dark [data-slot="repo-map"], [data-theme="dark"] [data-slot="repo-map"] {
  --rpm-bg: #18181b; --rpm-panel: #141416; --rpm-tile: #222226; --rpm-tile-hover: #2a2a30;
  --rpm-strong: rgba(255,255,255,0.92); --rpm-ink: rgba(255,255,255,0.88);
  --rpm-muted: rgba(255,255,255,0.48); --rpm-faint: rgba(255,255,255,0.32);
  --rpm-line: rgba(255,255,255,0.09); --rpm-hair: rgba(255,255,255,0.16);
  --rpm-subtle: rgba(255,255,255,0.06); --rpm-add: #5fc88a; --rpm-del: #ff6b5f;
  --rpm-conflict: #f59e0b; --rpm-conflict-ink: #ffb35c; --rpm-conflict-bg: rgba(245,158,11,0.18);
  --rpm-focus: rgba(77,141,255,0.85); --rpm-tip: rgba(244,244,246,0.96); --rpm-tip-text: #161618;
  --rpm-shadow: 0 0 0 0.5px rgba(255,255,255,0.1), 0 1px 2px rgba(0,0,0,0.4);
}
[data-slot="repo-map"][data-surface="classic"]:is(.dark *, [data-theme="dark"] *) {
  --rpm-tile: #222226; box-shadow: 0 0 0 1px rgba(255,255,255,0.09), 0 4px 16px rgba(0,0,0,0.45);
}
[data-slot="repo-map"] button:focus-visible { outline: 2px solid var(--rpm-focus); outline-offset: -2px; }
[data-slot="repo-map-bar"] { display: grid; gap: 8px; padding-bottom: 10px; }
[data-slot="repo-map-top"] { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
[data-slot="repo-map-branch"] { display: inline-flex; align-items: center; gap: 4px; height: 22px; padding: 0 7px; border-radius: 6px; background: var(--rpm-subtle); font-size: 11.5px; color: var(--rpm-muted); }
[data-slot="repo-map"][data-surface="classic"] [data-slot="repo-map-branch"] { border-radius: 999px; padding: 0 9px; }
[data-slot="repo-map-conflict-pill"] { display: inline-flex; align-items: center; gap: 4px; height: 22px; padding: 0 8px; border-radius: 6px; background: var(--rpm-conflict-bg); font-size: 11.5px; font-weight: 500; color: var(--rpm-conflict-ink); }
[data-slot="repo-map"][data-surface="classic"] [data-slot="repo-map-conflict-pill"] { border-radius: 999px; }
[data-slot="repo-map-agents"] { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0; border: 0; padding: 0; }
[data-slot="repo-map-agent"] { display: inline-flex; align-items: center; gap: 6px; height: 26px; padding: 0 8px; border: 0; border-radius: 7px; background: var(--rpm-bg); box-shadow: var(--rpm-shadow); font-size: 12px; font-weight: 500; color: var(--rpm-ink); cursor: pointer; transition: opacity 150ms ease, box-shadow 150ms ease, background-color 150ms ease; }
[data-slot="repo-map"][data-surface="classic"] [data-slot="repo-map-agent"] { border-radius: 999px; padding: 0 10px; }
[data-slot="repo-map-agent"][aria-pressed="true"] { box-shadow: inset 0 0 0 1.5px var(--rpm-c); background: color-mix(in srgb, var(--rpm-c) 8%, var(--rpm-bg)); }
[data-slot="repo-map-agent"][data-dim="true"] { opacity: 0.42; }
[data-slot="repo-map-agent-count"] { display: inline-flex; align-items: center; justify-content: center; min-width: 16px; height: 16px; padding: 0 4px; border-radius: 4px; background: var(--rpm-subtle); font-size: 11px; color: var(--rpm-muted); }
[data-slot="repo-map-ext"] { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 10px; min-width: 0; }
[data-slot="repo-map-seg"] { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 2px; min-width: 0; max-width: 100%; margin: 0; border: 0; padding: 2px; border-radius: 8px; background: var(--rpm-subtle); box-shadow: inset 0 0 0 0.5px var(--rpm-line); }
[data-slot="repo-map-seg"] > button { height: 22px; padding: 0 8px; border: 0; border-radius: 6px; background: transparent; font-size: 11.5px; font-weight: 500; color: var(--rpm-muted); cursor: pointer; white-space: nowrap; }
[data-slot="repo-map-seg"] > button[aria-pressed="true"] { background: var(--rpm-bg); color: var(--rpm-ink); box-shadow: var(--rpm-shadow); }
[data-slot="repo-map-search"] { display: inline-flex; align-items: center; gap: 6px; height: 26px; padding: 0 8px; border-radius: 7px; background: var(--rpm-bg); box-shadow: var(--rpm-shadow); color: var(--rpm-muted); }
[data-slot="repo-map-search"] input { width: 132px; border: 0; background: transparent; font: inherit; font-size: 12px; color: var(--rpm-ink); outline: none; }
[data-slot="repo-map-stage"] { position: relative; width: 100%; height: var(--rpm-height); border-radius: 10px; background: var(--rpm-bg); box-shadow: var(--rpm-shadow); overflow: visible; }
[data-slot="repo-map-canvas"] { position: absolute; inset: 0; border-radius: inherit; overflow: hidden; }
[data-slot="repo-map"][data-surface="classic"] [data-slot="repo-map-stage"] { border-radius: 14px; background: var(--rpm-panel); box-shadow: inset 0 0 0 0.5px var(--rpm-line); }
[data-slot="repo-map-folder"] { position: absolute; left: var(--x); top: var(--y); width: var(--w); height: var(--h); box-sizing: border-box; border-right: 0.5px solid var(--rpm-line); border-bottom: 0.5px solid var(--rpm-line); }
[data-slot="repo-map-folder-head"] { position: absolute; top: 3px; left: 6px; right: 6px; display: flex; align-items: center; gap: 4px; font-size: 11px; line-height: 15px; color: var(--rpm-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
[data-slot="repo-map-folder-btn"] { border: 0; background: transparent; padding: 0; font: inherit; color: var(--rpm-muted); cursor: pointer; text-align: left; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
[data-slot="repo-map-folder-btn"]:hover { color: var(--rpm-strong); text-decoration: underline; }
[data-slot="repo-map-tile"] {
  position: absolute; left: calc(var(--x) + 2px); top: calc(var(--y) + 2px);
  width: max(4px, calc(var(--w) - 4px)); height: max(4px, calc(var(--h) - 4px));
  display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-start;
  overflow: hidden; padding: 5px 6px; border: 0; border-radius: 7px; background: var(--rpm-tile);
  box-shadow: inset 0 0 0 0.5px var(--rpm-line); text-align: left; cursor: pointer;
  transition: opacity 180ms ease, background-color 200ms ease, box-shadow 200ms ease;
}
[data-slot="repo-map-tile"]:hover { background: var(--rpm-tile-hover); }
[data-slot="repo-map-tile"][data-dim="true"] { opacity: 0.24; }
[data-slot="repo-map-tile"][data-selected="true"] { box-shadow: inset 0 0 0 1.5px var(--rpm-focus); z-index: 2; }
[data-slot="repo-map-tile"][data-state="changed"] { background: color-mix(in srgb, var(--rpm-c) 8%, var(--rpm-tile)); box-shadow: inset 0 0 0 0.75px color-mix(in srgb, var(--rpm-c) 34%, transparent); }
[data-slot="repo-map-tile"][data-state="edit"] { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--rpm-c) 56%, transparent); }
[data-slot="repo-map-tile"][data-state="read"] { box-shadow: inset 0 0 0 1px transparent; outline: 1px dashed color-mix(in srgb, var(--rpm-c) 72%, transparent); outline-offset: -1px; }
[data-slot="repo-map-tile"][data-state="conflict"] { background: var(--rpm-conflict-bg); box-shadow: inset 0 0 0 1.25px var(--rpm-conflict); }
[data-slot="repo-map-fill"] { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(0deg, color-mix(in srgb, var(--rpm-c) 24%, transparent), color-mix(in srgb, var(--rpm-c) 3%, transparent) 68%, transparent); transform-origin: bottom; }
[data-slot="repo-map-sheen"] { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(110deg, transparent 25%, color-mix(in srgb, var(--rpm-bg) 52%, transparent) 50%, transparent 75%); background-size: 220% 100%; }
[data-slot="repo-map-pins"] { position: absolute; left: 5px; bottom: 5px; display: flex; align-items: center; gap: 3px; z-index: 2; pointer-events: none; }
[data-slot="repo-map-pin"] { display: grid; place-items: center; width: 18px; height: 18px; border-radius: 5px; background: var(--rpm-bg); box-shadow: 0 0 0 0.5px color-mix(in srgb, var(--rpm-c) 35%, transparent), 0 1px 2px rgba(0,0,0,0.08); }
[data-slot="repo-map"][data-surface="classic"] [data-slot="repo-map-pin"] { border-radius: 999px; }
[data-slot="repo-map-mark"] { display: grid; flex: none; grid-template-columns: repeat(3, 3px); grid-auto-rows: 3px; gap: 1.5px; width: 12px; height: 12px; place-content: center; }
[data-slot="repo-map-mark"] > i { border-radius: 0.75px; background: var(--rpm-c); opacity: 0; }
[data-slot="repo-map-mark"] > i[data-on="true"] { opacity: 1; }
[data-slot="repo-map-tip"] { position: absolute; z-index: 20; min-width: 196px; max-width: 280px; padding: 8px 10px; border-radius: 8px; background: var(--rpm-tip); color: var(--rpm-tip-text); font-size: 11.5px; line-height: 16px; box-shadow: var(--rpm-shadow-pop); pointer-events: none; }
[data-slot="repo-map-inspector"] { margin-top: 10px; display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; padding: 9px 12px; border-radius: 9px; background: var(--rpm-bg); box-shadow: var(--rpm-shadow); font-size: 12px; }
[data-slot="repo-map"][data-surface="classic"] [data-slot="repo-map-inspector"] { background: var(--rpm-panel); box-shadow: inset 0 0 0 0.5px var(--rpm-line); }
@container matt-rpm (max-width: 560px) {
  [data-slot="repo-map"] { --rpm-height: 400px; }
  [data-slot="repo-map-search"] input { width: 104px; }
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-rpm-sheen { from { background-position: 180% 0; } to { background-position: -80% 0; } }
  @keyframes matt-rpm-twinkle { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
  @keyframes matt-rpm-conflict { 0%, 100% { box-shadow: inset 0 0 0 1.25px var(--rpm-conflict); } 50% { box-shadow: inset 0 0 0 2px var(--rpm-conflict), 0 0 0 2px var(--rpm-conflict-bg); } }
  @keyframes matt-rpm-fill { from { transform: scaleY(0.15); opacity: 0.4; } to { transform: scaleY(1); opacity: 1; } }
  [data-slot="repo-map-fill"] { animation: matt-rpm-fill 320ms var(--rpm-ease) both; }
  [data-slot="repo-map-sheen"] { animation: matt-rpm-sheen 1600ms linear infinite; }
  [data-slot="repo-map-mark"][data-busy="true"] > i[data-on="true"] { animation: matt-rpm-twinkle 960ms ease-in-out infinite; }
  [data-slot="repo-map-tile"][data-state="conflict"] { animation: matt-rpm-conflict 1100ms ease-in-out infinite; }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="repo-map"] *, [data-slot="repo-map"] *::before, [data-slot="repo-map"] *::after { animation: none !important; transition: none !important; }
}`;
export type RepoMapSurface = "clean" | "classic";
export type RepoMapAgentAction = "edit" | "read";
export type RepoMapWeightMode = "lines" | "churn" | "tokens";
export type RepoMapStatusFilter = "all" | "changed" | "active" | "conflict";

export interface RepoFileEdit {
  agent: string;
  added?: number;
  removed?: number;
  timestamp?: string;
}

export interface RepoFile {
  path: string;
  lines: number;
  tokens?: number;
  edits?: readonly RepoFileEdit[];
}

export interface RepoAgent {
  id: string;
  name: string;
  color?: string;
  file?: string;
  action?: RepoMapAgentAction;
  task?: string;
}

/** 组件数据模型：仓库文件与协作智能体列表 */
export interface RepoMapData {
  files: readonly RepoFile[];
  agents?: readonly RepoAgent[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface RepoMapLabels extends DataStateLabels {
  defaultTitle: string;
  agentsGroup: string;
  agentChip: (name: string, count: string) => string;
  conflictPill: (count: string) => string;
  changedSummary: (changed: string, total: string) => string;
  searchAriaLabel: string;
  searchPlaceholder: string;
  clearSearch: string;
  backToAll: (folder: string) => string;
  focusFolder: (folder: string) => string;
  statusFilterGroup: string;
  statusFilters: Record<RepoMapStatusFilter, string>;
  weightModeGroup: string;
  weightModes: Record<RepoMapWeightMode, string>;
  depthGroup: string;
  depthLevel: (level: number) => string;
  linesUnit: (count: string) => string;
  tokensUnit: (count: string) => string;
  conflictShort: string;
  conflictLong: string;
  editing: string;
  reading: string;
  liveEditing: (agent: string, file: string) => string;
  liveReading: (agent: string, file: string) => string;
  tileAriaConflict: (agents: string) => string;
  tileAriaEditing: (agent: string) => string;
  tileAriaReading: (agent: string) => string;
  tileAriaModifiedBy: (agent: string) => string;
  tileAriaModified: string;
  closeInspector: string;
}

export interface RepoMapBaseProps
  extends Omit<ComponentProps<"section">, "title" | "children">, DataStatusProps {
  /** 仓库标题 */
  title?: ReactNode;
  /** 分支名称 */
  branch?: ReactNode;
  /** 视觉表面预设 */
  surface?: RepoMapSurface;
  /** 覆盖默认 Agent 调色板 */
  palette?: readonly string[];
  /** 覆盖数字格式化（行数、Token 数、变更统计等） */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部全部文案 */
  labels?: Partial<RepoMapLabels>;
  /** 受控选中的 Agent ID */
  selectedAgent?: string | null;
  /** 非受控初始选中的 Agent ID */
  defaultSelectedAgent?: string | null;
  /** Agent 筛选变化回调 */
  onSelectedAgentChange?: (agentId: string | null) => void;
  /** 点击文件图块回调 */
  onSelectFile?: (file: RepoFile) => void;
  /** 是否显示路径搜索框 */
  searchable?: boolean;
  /** 受控搜索关键词 */
  query?: string;
  /** 非受控初始搜索关键词 */
  defaultQuery?: string;
  /** 搜索关键词变化回调 */
  onQueryChange?: (query: string) => void;
  /** 是否显示状态筛选组 */
  filterable?: boolean;
  /** 受控状态筛选值 */
  statusFilter?: RepoMapStatusFilter;
  /** 非受控初始状态筛选值 */
  defaultStatusFilter?: RepoMapStatusFilter;
  /** 状态筛选变化回调 */
  onStatusFilterChange?: (filter: RepoMapStatusFilter) => void;
  /** 可选面积权重维度 */
  weightModes?: readonly RepoMapWeightMode[];
  /** 受控当前权重维度 */
  weightMode?: RepoMapWeightMode;
  /** 非受控初始权重维度 */
  defaultWeightMode?: RepoMapWeightMode;
  /** 权重维度变化回调 */
  onWeightModeChange?: (mode: RepoMapWeightMode) => void;
  /** 可选目录聚合深度 */
  depthOptions?: readonly number[];
  /** 受控目录聚合深度 */
  depth?: number;
  /** 非受控初始目录聚合深度 */
  defaultDepth?: number;
  /** 目录聚合深度变化回调 */
  onDepthChange?: (depth: number) => void;
  /** 是否支持点击目录标题下钻聚焦 */
  drillable?: boolean;
  /** 受控当前下钻目录 */
  drilledFolder?: string | null;
  /** 非受控初始下钻目录 */
  defaultDrilledFolder?: string | null;
  /** 下钻目录变化回调 */
  onDrilledFolderChange?: (folder: string | null) => void;
  /** 点击文件后是否展开底部检视条 */
  inspectable?: boolean;
}

export type RepoMapProps<TSource = RepoMapData> = RepoMapBaseProps &
  DataSourceProps<RepoMapData, TSource>;
const FILTER_KEYS: readonly RepoMapStatusFilter[] = ["all", "changed", "active", "conflict"];

function AgentChipsBar({
  agents,
  selectedAgentId,
  labels,
  formatValue,
  onToggleAgent,
}: {
  agents: readonly ResolvedAgent[];
  selectedAgentId: string | null;
  labels: RepoMapLabels;
  formatValue: (value: number) => string;
  onToggleAgent: (id: string) => void;
}) {
  if (agents.length === 0) return null;
  return (
    <fieldset data-slot="repo-map-agents" aria-label={labels.agentsGroup}>
      {agents.map((agent) => {
        const active = selectedAgentId === agent.id;
        const countText = formatValue(agent.touchedCount);
        return (
          <button
            key={agent.id}
            type="button"
            data-slot="repo-map-agent"
            data-dim={selectedAgentId !== null && !active ? "true" : undefined}
            aria-pressed={active}
            aria-label={labels.agentChip(agent.name, countText)}
            style={{ "--rpm-c": agent.resolvedColor } as CSSProperties}
            onClick={() => onToggleAgent(agent.id)}
          >
            <AgentPixelMark
              seed={agent.id}
              color={agent.resolvedColor}
              busy={Boolean(agent.file && agent.actionType === "edit")}
            />
            <span>{agent.name}</span>
            <span data-slot="repo-map-agent-count">{countText}</span>
          </button>
        );
      })}
    </fieldset>
  );
}

interface RepoMapHeaderProps {
  titleId: string;
  title: ReactNode;
  branch?: ReactNode;
  showMetrics: boolean;
  changedCount: number;
  totalCount: number;
  conflictCount: number;
  agents: readonly ResolvedAgent[];
  selectedAgentId: string | null;
  labels: RepoMapLabels;
  formatValue: (value: number) => string;
  onToggleAgent: (id: string) => void;
}

function RepoMapHeader(props: RepoMapHeaderProps) {
  const { labels, formatValue } = props;
  return (
    <header data-slot="repo-map-bar">
      <div data-slot="repo-map-top">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 font-medium"
            style={{ color: "var(--rpm-strong)" }}
          >
            <Folder
              className="size-4 shrink-0"
              style={{ color: "var(--ui-signal)" }}
              aria-hidden="true"
            />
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
          {props.showMetrics && props.conflictCount > 0 && (
            <span data-slot="repo-map-conflict-pill" data-testid="repo-map-conflict">
              <AlertTriangle className="size-3 shrink-0" aria-hidden="true" />
              <span>{labels.conflictPill(formatValue(props.conflictCount))}</span>
            </span>
          )}
        </div>
        {props.showMetrics && (
          <span className="text-[12px]" style={{ color: "var(--rpm-muted)" }}>
            {labels.changedSummary(formatValue(props.changedCount), formatValue(props.totalCount))}
          </span>
        )}
      </div>
      {props.showMetrics && (
        <AgentChipsBar
          agents={props.agents}
          selectedAgentId={props.selectedAgentId}
          labels={labels}
          formatValue={formatValue}
          onToggleAgent={props.onToggleAgent}
        />
      )}
    </header>
  );
}

function SearchBox({
  query,
  labels,
  onQueryChange,
}: {
  query: string;
  labels: RepoMapLabels;
  onQueryChange: (q: string) => void;
}) {
  return (
    <label data-slot="repo-map-search" aria-label={labels.searchAriaLabel}>
      <Search className="size-3.5 shrink-0" aria-hidden="true" />
      <input
        type="text"
        placeholder={labels.searchPlaceholder}
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
      />
      {query && (
        <button
          type="button"
          aria-label={labels.clearSearch}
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
  labels: RepoMapLabels;
}

function SearchAndFilterGroup(props: SearchFilterProps) {
  const { labels } = props;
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
          <span>{labels.backToAll(props.drilledFolder)}</span>
        </button>
      )}
      {props.searchable && (
        <SearchBox query={props.query} labels={labels} onQueryChange={props.onQueryChange} />
      )}
      {props.filterable && (
        <fieldset data-slot="repo-map-seg" aria-label={labels.statusFilterGroup}>
          {FILTER_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={props.statusFilter === key}
              onClick={() => props.onStatusFilterChange(key)}
            >
              {labels.statusFilters[key]}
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
  labels: RepoMapLabels;
}) {
  const { labels } = props;
  return (
    <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
      {props.weightModes && props.weightModes.length > 1 && (
        <fieldset data-slot="repo-map-seg" aria-label={labels.weightModeGroup}>
          {props.weightModes.map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={props.weightMode === mode}
              onClick={() => props.onWeightModeChange(mode)}
            >
              {labels.weightModes[mode]}
            </button>
          ))}
        </fieldset>
      )}
      {props.depthOptions && props.depthOptions.length > 1 && (
        <fieldset data-slot="repo-map-seg" aria-label={labels.depthGroup}>
          {props.depthOptions.map((lvl) => (
            <button
              key={lvl}
              type="button"
              aria-pressed={props.depth === lvl}
              onClick={() => props.onDepthChange(lvl)}
            >
              {labels.depthLevel(lvl)}
            </button>
          ))}
        </fieldset>
      )}
    </div>
  );
}

interface RepoMapExtBarProps extends SearchFilterProps {
  weightModes?: readonly RepoMapWeightMode[];
  weightMode: RepoMapWeightMode;
  onWeightModeChange: (next: RepoMapWeightMode) => void;
  depthOptions?: readonly number[];
  depth: number;
  onDepthChange: (next: number) => void;
}

function RepoMapExtBar(props: RepoMapExtBarProps) {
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
const DEFAULT_INT_FORMATTER = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });

const defaultFormatRepoNumber = (value: number): string => DEFAULT_INT_FORMATTER.format(value);

const DEFAULT_REPO_MAP_LABELS: RepoMapLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "仓库代码地图",
  agentsGroup: "参与智能体",
  agentChip: (name, count) => `${name}，涉及 ${count} 个文件`,
  conflictPill: (count) => `${count} 处冲突`,
  changedSummary: (changed, total) => `${changed} / ${total} 个文件已变更`,
  searchAriaLabel: "搜索文件路径",
  searchPlaceholder: "筛选路径...",
  clearSearch: "清空搜索",
  backToAll: (folder) => `返回全仓 · ${folder}`,
  focusFolder: (folder) => `聚焦目录 ${folder}`,
  statusFilterGroup: "文件状态筛选",
  statusFilters: {
    all: "全部",
    changed: "已变更",
    active: "活动中",
    conflict: "冲突",
  },
  weightModeGroup: "面积权重维度",
  weightModes: {
    lines: "行数",
    churn: "改动量",
    tokens: "Tokens",
  },
  depthGroup: "目录聚合层级",
  depthLevel: (level) => `${level} 级`,
  linesUnit: (count) => `${count} 行`,
  tokensUnit: (count) => `${count} tokens`,
  conflictShort: "冲突",
  conflictLong: "多智能体写入冲突",
  editing: "编辑中",
  reading: "读取中",
  liveEditing: (agent, file) => `${agent}正在编辑 ${file}`,
  liveReading: (agent, file) => `${agent}正在读取 ${file}`,
  tileAriaConflict: (agents) => `冲突，${agents} 正在同时编辑`,
  tileAriaEditing: (agent) => `${agent} 正在编辑`,
  tileAriaReading: (agent) => `${agent} 正在读取`,
  tileAriaModifiedBy: (agent) => `由 ${agent} 修改`,
  tileAriaModified: "已修改",
  closeInspector: "关闭文件详情",
};

function mergeRepoMapLabels(labels?: Partial<RepoMapLabels>): RepoMapLabels {
  if (!labels) return DEFAULT_REPO_MAP_LABELS;
  return {
    ...DEFAULT_REPO_MAP_LABELS,
    ...labels,
    statusFilters: { ...DEFAULT_REPO_MAP_LABELS.statusFilters, ...labels.statusFilters },
    weightModes: { ...DEFAULT_REPO_MAP_LABELS.weightModes, ...labels.weightModes },
  };
}
const MULTI_PALETTE = [
  "rgba(166, 81, 240, 0.88)",
  "rgba(20, 179, 240, 0.88)",
  "rgba(95, 200, 138, 0.9)",
  "rgba(238, 62, 158, 0.88)",
  "rgba(242, 138, 46, 0.9)",
];
const SOLO_COLOR = "rgba(20, 179, 240, 0.88)";

interface ResolvedAgent extends RepoAgent {
  resolvedColor: string;
  actionType: "edit" | "read";
  touchedCount: number;
}

interface EnrichedRepoFile {
  file: RepoFile;
  name: string;
  folder: string;
  weight: number;
  totalAdded: number;
  totalRemoved: number;
  lastEditor: ResolvedAgent | null;
  activeAgents: ResolvedAgent[];
  editingAgents: ResolvedAgent[];
  readingAgents: ResolvedAgent[];
  conflict: boolean;
  changed: boolean;
  state: "conflict" | "edit" | "read" | "changed" | "idle";
  tintColor: string | null;
}

interface LayoutTile extends EnrichedRepoFile {
  box: RectBox;
}

interface LayoutFolder {
  name: string;
  box: RectBox;
  tiles: LayoutTile[];
}

function hashString(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function extractFolderKey(path: string, depth: number): string {
  const parts = path.replace(/^\/+/, "").split("/").filter(Boolean);
  if (parts.length <= 1) return "/";
  return parts.slice(0, -1).slice(0, Math.max(1, depth)).join("/");
}

function extractFileName(path: string): string {
  const parts = path.split("/").filter(Boolean);
  return parts[parts.length - 1] ?? path;
}

function resolveFileWeight(file: RepoFile, mode: RepoMapWeightMode): number {
  if (mode === "tokens") return Math.max(20, file.tokens ?? Math.round(file.lines * 9));
  if (mode === "churn") {
    let churn = 0;
    for (const edit of file.edits ?? []) churn += (edit.added ?? 0) + (edit.removed ?? 0);
    return Math.max(24, churn > 0 ? churn * 4 + 40 : 28);
  }
  return Math.max(20, file.lines || 20);
}

function dedupeFiles(files: readonly RepoFile[]): RepoFile[] {
  const seen = new Set<string>();
  return files.filter((file) => {
    if (seen.has(file.path)) return false;
    seen.add(file.path);
    return true;
  });
}

function countTouchedFiles(agent: RepoAgent, files: readonly RepoFile[]): number {
  const touched = new Set<string>();
  if (agent.file) touched.add(agent.file);
  for (const file of files) {
    if (file.edits?.some((e) => e.agent === agent.id)) touched.add(file.path);
  }
  return touched.size;
}

function pickAgentColor(
  agent: RepoAgent,
  idx: number,
  solo: boolean,
  colors: readonly string[],
  palette?: readonly string[],
): string {
  if (agent.color) return agent.color;
  if (solo) return palette?.[0] ?? SOLO_COLOR;
  return colors[idx % colors.length] ?? SOLO_COLOR;
}

function resolveAgents(
  agents: readonly RepoAgent[] | undefined,
  files: readonly RepoFile[],
  palette?: readonly string[],
): ResolvedAgent[] {
  const list = agents ?? [];
  const colors = palette && palette.length > 0 ? palette : MULTI_PALETTE;
  const solo = list.length === 1;
  return list.map((agent, idx) => ({
    ...agent,
    resolvedColor: pickAgentColor(agent, idx, solo, colors, palette),
    actionType: agent.action ?? "edit",
    touchedCount: countTouchedFiles(agent, files),
  }));
}

function summarizeFileEdits(file: RepoFile, agentMap: Map<string, ResolvedAgent>) {
  let totalAdded = 0;
  let totalRemoved = 0;
  for (const edit of file.edits ?? []) {
    totalAdded += edit.added ?? 0;
    totalRemoved += edit.removed ?? 0;
  }
  const edits = file.edits ?? [];
  const lastEdit = edits[edits.length - 1];
  return {
    totalAdded,
    totalRemoved,
    changed: edits.length > 0,
    lastEditor: lastEdit ? (agentMap.get(lastEdit.agent) ?? null) : null,
  };
}

function resolveTileState(
  editingCount: number,
  readingCount: number,
  changed: boolean,
): EnrichedRepoFile["state"] {
  if (editingCount >= 2) return "conflict";
  if (editingCount > 0) return "edit";
  if (readingCount > 0) return "read";
  return changed ? "changed" : "idle";
}

function enrichSingleFile(
  file: RepoFile,
  agents: readonly ResolvedAgent[],
  agentMap: Map<string, ResolvedAgent>,
  depth: number,
  weightMode: RepoMapWeightMode,
): EnrichedRepoFile {
  const editSummary = summarizeFileEdits(file, agentMap);
  const activeAgents = agents.filter((a) => a.file === file.path);
  const editingAgents = activeAgents.filter((a) => a.actionType === "edit");
  const readingAgents = activeAgents.filter((a) => a.actionType === "read");
  const state = resolveTileState(editingAgents.length, readingAgents.length, editSummary.changed);
  const tintColor =
    editingAgents[0]?.resolvedColor ??
    readingAgents[0]?.resolvedColor ??
    editSummary.lastEditor?.resolvedColor ??
    null;
  return {
    file,
    name: extractFileName(file.path),
    folder: extractFolderKey(file.path, depth),
    weight: resolveFileWeight(file, weightMode),
    ...editSummary,
    activeAgents,
    editingAgents,
    readingAgents,
    conflict: state === "conflict",
    state,
    tintColor,
  };
}

function enrichFiles(
  files: readonly RepoFile[],
  agents: readonly ResolvedAgent[],
  depth: number,
  weightMode: RepoMapWeightMode,
): EnrichedRepoFile[] {
  const agentMap = new Map(agents.map((a) => [a.id, a]));
  return files.map((file) => enrichSingleFile(file, agents, agentMap, depth, weightMode));
}

function buildRepoTreemap(
  enriched: readonly EnrichedRepoFile[],
  width: number,
  height: number,
): LayoutFolder[] {
  const order: string[] = [];
  const grouped = new Map<string, EnrichedRepoFile[]>();
  for (const item of enriched) {
    const bucket = grouped.get(item.folder) ?? [];
    if (!grouped.has(item.folder)) {
      grouped.set(item.folder, bucket);
      order.push(item.folder);
    }
    bucket.push(item);
  }
  const placed = squarifyLayout(
    order.map((name) => {
      const list = grouped.get(name) ?? [];
      return { item: { name, list }, weight: list.reduce((s, x) => s + x.weight, 0) };
    }),
    { x: 0, y: 0, w: width, h: height },
  );
  return placed.map(({ item, box }) => {
    const inner = { x: 5, y: 21, w: Math.max(8, box.w - 10), h: Math.max(8, box.h - 26) };
    const tiles = squarifyLayout(
      item.list.map((e) => ({ item: e, weight: e.weight })),
      inner,
    ).map((t) => ({
      ...t.item,
      box: t.box,
    }));
    return { name: item.name, box, tiles };
  });
}

function matchesStatus(tile: EnrichedRepoFile, status: RepoMapStatusFilter): boolean {
  if (status === "changed") return tile.changed;
  if (status === "active") return tile.activeAgents.length > 0;
  if (status === "conflict") return tile.conflict;
  return true;
}

function matchesTileFilters(
  tile: EnrichedRepoFile,
  selectedAgentId: string | null,
  statusFilter: RepoMapStatusFilter,
  query: string,
): boolean {
  if (selectedAgentId) {
    const touched =
      tile.activeAgents.some((a) => a.id === selectedAgentId) ||
      Boolean(tile.file.edits?.some((e) => e.agent === selectedAgentId));
    if (!touched) return false;
  }
  if (!matchesStatus(tile, statusFilter)) return false;
  const trimmed = query.trim().toLowerCase();
  return !trimmed || tile.file.path.toLowerCase().includes(trimmed);
}
type RepoView = ReturnType<typeof useRepoView>;
type RepoState = ReturnType<typeof useRepoMapState>;

function resolveNextTileIndex(key: string, idx: number, total: number): number | null {
  if (total === 0) return null;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  if (key === "ArrowRight" || key === "ArrowDown") return (idx + 1) % total;
  if (key === "ArrowLeft" || key === "ArrowUp") return (idx - 1 + total) % total;
  return null;
}

interface StageFoldersProps {
  focusPath: string | null;
  inspectedPath: string | null;
  selectedAgentId: string | null;
  statusFilter: RepoMapStatusFilter;
  query: string;
  drillable: boolean;
  labels: RepoMapLabels;
  formatValue: (value: number) => string;
  onDrillFolder: (folder: string) => void;
  onFocusTile: (path: string, keyboard: boolean) => void;
  onHoverTile: (path: string | null) => void;
  onClickTile: (tile: LayoutTile) => void;
  onTileKeyDown: (event: KeyboardEvent<HTMLButtonElement>, path: string) => void;
  registerTileRef: (path: string, el: HTMLButtonElement | null) => void;
}

function RepoFolderBlock({ folder, props }: { folder: LayoutFolder; props: StageFoldersProps }) {
  const boxStyle = {
    "--x": `${folder.box.x.toFixed(1)}px`,
    "--y": `${folder.box.y.toFixed(1)}px`,
    "--w": `${folder.box.w.toFixed(1)}px`,
    "--h": `${folder.box.h.toFixed(1)}px`,
  } as CSSProperties;

  return (
    <div data-slot="repo-map-folder" style={boxStyle}>
      <div data-slot="repo-map-folder-head">
        {props.drillable ? (
          <button
            type="button"
            data-slot="repo-map-folder-btn"
            onClick={() => props.onDrillFolder(folder.name)}
            title={props.labels.focusFolder(folder.name)}
          >
            {folder.name}
          </button>
        ) : (
          <span className="truncate">{folder.name}</span>
        )}
      </div>
      {folder.tiles.map((tile) => (
        <RepoTile
          key={tile.file.path}
          tile={tile}
          dimmed={!matchesTileFilters(tile, props.selectedAgentId, props.statusFilter, props.query)}
          selected={props.inspectedPath === tile.file.path}
          tabIndex={tile.file.path === props.focusPath ? 0 : -1}
          labels={props.labels}
          formatValue={props.formatValue}
          registerRef={(el) => props.registerTileRef(tile.file.path, el)}
          onFocus={(kb) => props.onFocusTile(tile.file.path, kb)}
          onHover={(on) => props.onHoverTile(on ? tile.file.path : null)}
          onClick={() => props.onClickTile(tile)}
          onKeyDown={(e) => props.onTileKeyDown(e, tile.file.path)}
        />
      ))}
    </div>
  );
}

function useFolderProps(
  props: RepoMapBaseProps,
  st: RepoState,
  view: RepoView,
  labels: RepoMapLabels,
  formatValue: (value: number) => string,
): StageFoldersProps {
  const tileRefs = useRef(new Map<string, HTMLButtonElement>());
  const onTileKeyDown = (event: KeyboardEvent<HTMLButtonElement>, path: string) => {
    if (event.key === "Escape") {
      event.preventDefault();
      st.setHoverPath(null);
      st.setActivePath(null);
      st.setSelectedAgentId(null);
      return;
    }
    const nextIdx = resolveNextTileIndex(
      event.key,
      view.flatTiles.findIndex((t) => t.file.path === path),
      view.flatTiles.length,
    );
    if (nextIdx === null) return;
    event.preventDefault();
    const target = view.flatTiles[nextIdx]!;
    st.setActivePath(target.file.path);
    tileRefs.current.get(target.file.path)?.focus();
  };
  return {
    focusPath: view.focusPath,
    inspectedPath: st.inspectedPath,
    selectedAgentId: st.selectedAgentId,
    statusFilter: st.statusFilter,
    query: st.query,
    drillable: Boolean(props.drillable),
    labels,
    formatValue,
    onDrillFolder: (folder) => st.setDrilledFolder(st.drilledFolder === folder ? null : folder),
    onFocusTile: (path, kb) => st.setActivePath(kb ? path : null),
    onHoverTile: st.setHoverPath,
    onClickTile: (tile) => {
      st.setInspectedPath(tile.file.path);
      props.onSelectFile?.(tile.file);
    },
    onTileKeyDown,
    registerTileRef: (path, el) =>
      el ? tileRefs.current.set(path, el) : tileRefs.current.delete(path),
  };
}

function InspectorMetrics({
  file,
  labels,
  formatValue,
}: {
  file: EnrichedRepoFile;
  labels: RepoMapLabels;
  formatValue: (value: number) => string;
}) {
  return (
    <>
      <span className="font-mono text-[12px] font-medium" style={{ color: "var(--rpm-strong)" }}>
        {file.file.path}
      </span>
      <span style={{ color: "var(--rpm-muted)" }}>
        {labels.linesUnit(formatValue(file.file.lines))}
        {file.file.tokens ? ` · ${labels.tokensUnit(formatValue(file.file.tokens))}` : ""}
      </span>
      {file.changed && (
        <span className="inline-flex items-center gap-1.5 text-[11.5px]">
          <span style={{ color: "var(--rpm-add)" }}>+{formatValue(file.totalAdded)}</span>
          <span style={{ color: "var(--rpm-del)" }}>−{formatValue(file.totalRemoved)}</span>
        </span>
      )}
    </>
  );
}

function RepoMapInspector({
  file,
  labels,
  formatValue,
  onClose,
}: {
  file: EnrichedRepoFile | null;
  labels: RepoMapLabels;
  formatValue: (value: number) => string;
  onClose: () => void;
}) {
  if (!file) return null;
  return (
    <div data-slot="repo-map-inspector" data-testid="repo-map-inspector">
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1">
        <InspectorMetrics file={file} labels={labels} formatValue={formatValue} />
        {file.activeAgents.map((a) => (
          <span
            key={a.id}
            className="inline-flex items-center gap-1 text-[11.5px]"
            style={{ color: "var(--rpm-muted)" }}
          >
            <AgentPixelMark seed={a.id} color={a.resolvedColor} busy={a.actionType === "edit"} />
            <span>
              {a.name}（{a.actionType === "edit" ? labels.editing : labels.reading}
              {a.task ? `：${a.task}` : ""}）
            </span>
          </span>
        ))}
      </div>
      <button
        type="button"
        aria-label={labels.closeInspector}
        onClick={onClose}
        className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent"
        style={{ color: "var(--rpm-muted)" }}
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}

interface RepoMapStageRegionProps {
  ref?: React.Ref<HTMLDivElement>;
  titleId: string;
  st: RepoState;
  view: RepoView;
  size: { w: number; h: number };
  folderProps: StageFoldersProps;
  labels: RepoMapLabels;
  formatValue: (value: number) => string;
}

function RepoMapStageRegion({ ref, ...p }: RepoMapStageRegionProps) {
  return (
    <>
      <div
        ref={ref}
        data-slot="repo-map-stage"
        aria-labelledby={p.titleId}
        onPointerLeave={() => p.st.setHoverPath(null)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) p.st.setActivePath(null);
        }}
      >
        <div data-slot="repo-map-canvas">
          {p.view.folders.map((folder) => (
            <RepoFolderBlock key={folder.name} folder={folder} props={p.folderProps} />
          ))}
        </div>
        {p.view.tipTile && p.view.tipFolder && (
          <RepoTileTooltip
            tile={p.view.tipTile}
            folderBox={p.view.tipFolder.box}
            stageWidth={p.size.w}
            stageHeight={p.size.h}
            labels={p.labels}
            formatValue={p.formatValue}
          />
        )}
      </div>
      <RepoMapInspector
        file={p.view.inspectedFile}
        labels={p.labels}
        formatValue={p.formatValue}
        onClose={() => p.st.setInspectedPath(null)}
      />
      <p className="sr-only" aria-live="polite">
        {p.view.liveSummary}
      </p>
    </>
  );
}
function useControllable<T>(
  controlled: T | undefined,
  initial: T,
  onChange?: (next: T) => void,
): [T, (next: T) => void] {
  const [inner, setInner] = useState<T>(initial);
  const value = controlled !== undefined ? controlled : inner;
  const setValue = (next: T) => {
    if (controlled === undefined) setInner(next);
    onChange?.(next);
  };
  return [value, setValue];
}

function useRepoFiltersState(props: RepoMapBaseProps) {
  const [query, setQuery] = useControllable(
    props.query,
    props.defaultQuery ?? "",
    props.onQueryChange,
  );
  const [statusFilter, setStatusFilter] = useControllable<RepoMapStatusFilter>(
    props.statusFilter,
    props.defaultStatusFilter ?? "all",
    props.onStatusFilterChange,
  );
  const [weightMode, setWeightMode] = useControllable<RepoMapWeightMode>(
    props.weightMode,
    props.defaultWeightMode ?? props.weightModes?.[0] ?? "lines",
    props.onWeightModeChange,
  );
  const [depth, setDepth] = useControllable(
    props.depth,
    props.defaultDepth ?? 2,
    props.onDepthChange,
  );
  const [drilledFolder, setDrilledFolder] = useControllable<string | null>(
    props.drilledFolder,
    props.defaultDrilledFolder ?? null,
    props.onDrilledFolderChange,
  );
  return {
    query,
    setQuery,
    statusFilter,
    setStatusFilter,
    weightMode,
    setWeightMode,
    depth,
    setDepth,
    drilledFolder,
    setDrilledFolder,
  };
}

function useRepoMapState(props: RepoMapBaseProps) {
  const [selectedAgentId, setSelectedAgentId] = useControllable<string | null>(
    props.selectedAgent,
    props.defaultSelectedAgent ?? null,
    props.onSelectedAgentChange,
  );
  const filters = useRepoFiltersState(props);
  const [activePath, setActivePath] = useState<string | null>(null);
  const [hoverPath, setHoverPath] = useState<string | null>(null);
  const [inspectedPath, setInspectedPath] = useState<string | null>(null);
  return {
    selectedAgentId,
    setSelectedAgentId,
    toggleAgent: (id: string) => setSelectedAgentId(selectedAgentId === id ? null : id),
    ...filters,
    activePath,
    setActivePath,
    hoverPath,
    setHoverPath,
    inspectedPath,
    setInspectedPath,
  };
}

function findTileTip(folders: readonly LayoutFolder[], tipPath: string | null) {
  if (!tipPath) return { tipFolder: null, tipTile: null };
  for (const folder of folders) {
    const tile = folder.tiles.find((t) => t.file.path === tipPath);
    if (tile) return { tipFolder: folder, tipTile: tile };
  }
  return { tipFolder: null, tipTile: null };
}

function buildLiveSummary(agents: readonly ResolvedAgent[], labels: RepoMapLabels): string {
  return agents
    .filter((a) => Boolean(a.file))
    .map((a) =>
      a.actionType === "edit"
        ? labels.liveEditing(a.name, a.file!)
        : labels.liveReading(a.name, a.file!),
    )
    .join("；");
}

function resolveFocusAndInspected(
  allEnriched: ReturnType<typeof enrichFiles>,
  flatTiles: LayoutFolder["tiles"],
  activePath: string | null,
  inspectedPath: string | null,
  inspectable: boolean,
) {
  const hasActive = Boolean(activePath && flatTiles.some((t) => t.file.path === activePath));
  const focusPath = hasActive ? activePath : (flatTiles[0]?.file.path ?? null);
  const inspectedFile = inspectable
    ? (allEnriched.find((item) => item.file.path === inspectedPath) ?? null)
    : null;
  return { focusPath, inspectedFile };
}

function computeRepoViewModel(args: {
  data: RepoMapData | undefined;
  palette: readonly string[] | undefined;
  inspectable: boolean;
  depth: number;
  weightMode: RepoMapWeightMode;
  drilledFolder: string | null;
  hoverPath: string | null;
  activePath: string | null;
  inspectedPath: string | null;
  w: number;
  h: number;
  labels: RepoMapLabels;
}) {
  const uniqueFiles = dedupeFiles(args.data?.files ?? []);
  const agents = resolveAgents(args.data?.agents, uniqueFiles, args.palette);
  const allEnriched = enrichFiles(uniqueFiles, agents, args.depth, args.weightMode);
  const visible = args.drilledFolder
    ? allEnriched.filter((item) => item.folder === args.drilledFolder)
    : allEnriched;
  const folders = buildRepoTreemap(visible, args.w, args.h);
  const flatTiles = folders.flatMap((f) => f.tiles);
  const { tipFolder, tipTile } = findTileTip(folders, args.hoverPath ?? args.activePath);
  const { focusPath, inspectedFile } = resolveFocusAndInspected(
    allEnriched,
    flatTiles,
    args.activePath,
    args.inspectedPath,
    args.inspectable,
  );
  return {
    agents,
    allEnriched,
    folders,
    flatTiles,
    tipFolder,
    tipTile,
    focusPath,
    inspectedFile,
    liveSummary: buildLiveSummary(agents, args.labels),
  };
}

function useRepoView(
  data: RepoMapData | undefined,
  props: RepoMapBaseProps,
  st: ReturnType<typeof useRepoMapState>,
  size: { w: number; h: number },
  labels: RepoMapLabels,
) {
  return useMemo(
    () =>
      computeRepoViewModel({
        data,
        palette: props.palette,
        inspectable: Boolean(props.inspectable),
        depth: st.depth,
        weightMode: st.weightMode,
        drilledFolder: st.drilledFolder,
        hoverPath: st.hoverPath,
        activePath: st.activePath,
        inspectedPath: st.inspectedPath,
        w: size.w,
        h: size.h,
        labels,
      }),
    [
      data,
      props.palette,
      props.inspectable,
      st.depth,
      st.weightMode,
      st.drilledFolder,
      st.hoverPath,
      st.activePath,
      st.inspectedPath,
      size.w,
      size.h,
      labels,
    ],
  );
}
const TWINKLE_DELAYS = [0, 120, 240, 120, 240, 360, 240, 360, 480];

function AgentPixelMark({ seed, color, busy }: { seed: string; color: string; busy?: boolean }) {
  const h = hashString(seed);
  const bits = Array.from({ length: 9 }, (_, i) => ((h >> (i + 1)) & 1) === 1);
  bits[4] = true;
  return (
    <span
      data-slot="repo-map-mark"
      data-busy={busy ? "true" : undefined}
      style={{ "--rpm-c": color } as CSSProperties}
      aria-hidden="true"
    >
      {bits.map((on, i) => (
        <i
          key={i}
          data-on={on ? "true" : undefined}
          style={busy && on ? { animationDelay: `${TWINKLE_DELAYS[i]}ms` } : undefined}
        />
      ))}
    </span>
  );
}

function buildTileAriaLabel(
  tile: LayoutTile,
  labels: RepoMapLabels,
  formatValue: (value: number) => string,
): string {
  const parts = [tile.file.path, labels.linesUnit(formatValue(tile.file.lines))];
  if (tile.conflict) {
    parts.push(labels.tileAriaConflict(tile.editingAgents.map((a) => a.name).join(" / ")));
  } else if (tile.editingAgents.length > 0) {
    parts.push(labels.tileAriaEditing(tile.editingAgents[0]!.name));
  } else if (tile.readingAgents.length > 0) {
    parts.push(labels.tileAriaReading(tile.readingAgents[0]!.name));
  }
  if (tile.changed) {
    const by = tile.lastEditor
      ? labels.tileAriaModifiedBy(tile.lastEditor.name)
      : labels.tileAriaModified;
    parts.push(`${by}，+${formatValue(tile.totalAdded)} -${formatValue(tile.totalRemoved)}`);
  }
  return parts.join("，");
}

function TileSubtitle({
  tile,
  labels,
  formatValue,
}: {
  tile: LayoutTile;
  labels: RepoMapLabels;
  formatValue: (value: number) => string;
}) {
  if (tile.box.h < 42 || tile.box.w < 56) return null;
  if (tile.conflict) {
    return (
      <span
        className="relative z-[1] text-[11px] font-medium"
        style={{ color: "var(--rpm-conflict-ink)" }}
      >
        {labels.conflictShort}
      </span>
    );
  }
  if (tile.changed) {
    return (
      <span className="relative z-[1] inline-flex items-center gap-1.5 text-[11px]">
        <span style={{ color: "var(--rpm-add)" }}>+{formatValue(tile.totalAdded)}</span>
        <span style={{ color: "var(--rpm-del)" }}>−{formatValue(tile.totalRemoved)}</span>
      </span>
    );
  }
  return (
    <span className="relative z-[1] text-[11px]" style={{ color: "var(--rpm-muted)" }}>
      {labels.linesUnit(formatValue(tile.file.lines))}
    </span>
  );
}

function TileInnerContent({
  tile,
  labels,
  formatValue,
}: {
  tile: LayoutTile;
  labels: RepoMapLabels;
  formatValue: (value: number) => string;
}) {
  const showName = tile.box.w >= 42 && tile.box.h >= 24;
  const showPins = tile.activeAgents.length > 0 && tile.box.w >= 34 && tile.box.h >= 34;
  return (
    <>
      {tile.state === "edit" && (
        <>
          <span data-slot="repo-map-fill" aria-hidden="true" />
          <span data-slot="repo-map-sheen" aria-hidden="true" />
        </>
      )}
      {showName && (
        <span className="relative z-[1] w-full truncate text-[11.5px] font-medium leading-[15px]">
          {tile.name}
        </span>
      )}
      <TileSubtitle tile={tile} labels={labels} formatValue={formatValue} />
      {showPins && (
        <span data-slot="repo-map-pins">
          {tile.activeAgents.map((agent) => (
            <span
              key={agent.id}
              data-slot="repo-map-pin"
              style={{ "--rpm-c": agent.resolvedColor } as CSSProperties}
            >
              <AgentPixelMark
                seed={agent.id}
                color={agent.resolvedColor}
                busy={agent.actionType === "edit"}
              />
            </span>
          ))}
        </span>
      )}
    </>
  );
}

interface RepoTileProps {
  tile: LayoutTile;
  dimmed: boolean;
  selected: boolean;
  tabIndex: number;
  labels: RepoMapLabels;
  formatValue: (value: number) => string;
  registerRef: (el: HTMLButtonElement | null) => void;
  onFocus: (keyboard: boolean) => void;
  onHover: (active: boolean) => void;
  onClick: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

function RepoTile({
  tile,
  dimmed,
  selected,
  tabIndex,
  labels,
  formatValue,
  registerRef,
  onFocus,
  onHover,
  onClick,
  onKeyDown,
}: RepoTileProps) {
  const style = {
    "--x": `${tile.box.x.toFixed(1)}px`,
    "--y": `${tile.box.y.toFixed(1)}px`,
    "--w": `${tile.box.w.toFixed(1)}px`,
    "--h": `${tile.box.h.toFixed(1)}px`,
    ...(tile.tintColor ? { "--rpm-c": tile.tintColor } : {}),
  } as CSSProperties;

  return (
    <button
      ref={registerRef}
      type="button"
      data-slot="repo-map-tile"
      data-path={tile.file.path}
      data-state={tile.state}
      data-dim={dimmed ? "true" : undefined}
      data-selected={selected ? "true" : undefined}
      tabIndex={tabIndex}
      aria-label={buildTileAriaLabel(tile, labels, formatValue)}
      title={tile.file.path}
      style={style}
      onFocus={(e) => onFocus(e.currentTarget.matches(":focus-visible"))}
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      <TileInnerContent tile={tile} labels={labels} formatValue={formatValue} />
    </button>
  );
}

function TooltipEditFooter({
  tile,
  formatValue,
}: {
  tile: LayoutTile;
  formatValue: (value: number) => string;
}) {
  if (!tile.changed || !tile.lastEditor) return null;
  return (
    <div className="mt-1 flex items-center justify-between gap-2 border-t border-white/15 pt-1 text-[11px]">
      <span className="inline-flex items-center gap-1.5 truncate">
        <AgentPixelMark seed={tile.lastEditor.id} color={tile.lastEditor.resolvedColor} />
        <span>{tile.lastEditor.name}</span>
      </span>
      <span className="shrink-0">
        <span style={{ color: "var(--ui-success)" }}>+{formatValue(tile.totalAdded)}</span>{" "}
        <span style={{ color: "var(--ui-destructive)" }}>−{formatValue(tile.totalRemoved)}</span>
      </span>
    </div>
  );
}

interface RepoTileTooltipProps {
  tile: LayoutTile;
  folderBox: { x: number; y: number };
  stageWidth: number;
  stageHeight: number;
  labels: RepoMapLabels;
  formatValue: (value: number) => string;
}

function RepoTileTooltip({
  tile,
  folderBox,
  stageWidth,
  stageHeight,
  labels,
  formatValue,
}: RepoTileTooltipProps) {
  const absX = folderBox.x + tile.box.x + tile.box.w / 2;
  const absY = folderBox.y + tile.box.y;
  const left =
    absX > stageWidth * 0.62 ? Math.max(8, absX - 216) : Math.min(stageWidth - 210, absX + 10);
  const top =
    absY > stageHeight * 0.56 ? Math.max(8, absY - 94) : Math.min(stageHeight - 86, absY + 12);

  return (
    <div role="tooltip" data-slot="repo-map-tip" style={{ left: `${left}px`, top: `${top}px` }}>
      <div className="truncate font-medium">{tile.file.path}</div>
      <div className="mt-0.5 text-[11px] opacity-70">
        {labels.linesUnit(formatValue(tile.file.lines))}
        {tile.file.tokens ? ` · ${labels.tokensUnit(formatValue(tile.file.tokens))}` : ""}
        {tile.conflict ? ` · ${labels.conflictLong}` : ""}
      </div>
      {tile.activeAgents.map((agent) => (
        <div
          key={`act-${agent.id}`}
          className="mt-1 flex items-center justify-between gap-2 text-[11px]"
        >
          <span className="inline-flex items-center gap-1.5 truncate">
            <AgentPixelMark
              seed={agent.id}
              color={agent.resolvedColor}
              busy={agent.actionType === "edit"}
            />
            <span>{agent.name}</span>
          </span>
          <span className="shrink-0 opacity-80">
            {agent.actionType === "edit" ? labels.editing : labels.reading}
          </span>
        </div>
      ))}
      <TooltipEditFooter tile={tile} formatValue={formatValue} />
    </div>
  );
}
interface RectBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

function worstAspect(row: readonly number[], rowSum: number, side: number): number {
  if (row.length === 0 || side <= 0 || rowSum <= 0) return Infinity;
  const maxV = Math.max(...row);
  const minV = Math.min(...row);
  const s2 = side * side;
  const r2 = rowSum * rowSum;
  return Math.max((s2 * maxV) / r2, r2 / (s2 * Math.max(minV, 1e-6)));
}

function placeRow<T>(
  items: readonly { item: T; area: number }[],
  rowSum: number,
  rect: RectBox,
  horizontal: boolean,
): { placed: Array<{ item: T; box: RectBox }>; rest: RectBox } {
  const placed: Array<{ item: T; box: RectBox }> = [];
  if (horizontal) {
    const rowW = rect.h > 0 ? rowSum / rect.h : 0;
    let cy = rect.y;
    for (const entry of items) {
      const h = rowW > 0 ? entry.area / rowW : 0;
      placed.push({ item: entry.item, box: { x: rect.x, y: cy, w: rowW, h } });
      cy += h;
    }
    return {
      placed,
      rest: { x: rect.x + rowW, y: rect.y, w: Math.max(0, rect.w - rowW), h: rect.h },
    };
  }
  const rowH = rect.w > 0 ? rowSum / rect.w : 0;
  let cx = rect.x;
  for (const entry of items) {
    const w = rowH > 0 ? entry.area / rowH : 0;
    placed.push({ item: entry.item, box: { x: cx, y: rect.y, w, h: rowH } });
    cx += w;
  }
  return {
    placed,
    rest: { x: rect.x, y: rect.y + rowH, w: rect.w, h: Math.max(0, rect.h - rowH) },
  };
}

function squarifyLayout<T>(
  entries: readonly { item: T; weight: number }[],
  bounds: RectBox,
): Array<{ item: T; box: RectBox }> {
  const totalW = entries.reduce((acc, e) => acc + Math.max(1, e.weight), 0);
  const totalArea = bounds.w * bounds.h;
  if (entries.length === 0 || totalW <= 0 || totalArea <= 0) return [];
  const scaled = entries.map((e) => ({
    item: e.item,
    area: (Math.max(1, e.weight) / totalW) * totalArea,
  }));
  const result: Array<{ item: T; box: RectBox }> = [];
  let rect = { ...bounds };
  let idx = 0;

  while (idx < scaled.length) {
    const horizontal = rect.w >= rect.h;
    const side = Math.max(1, horizontal ? rect.h : rect.w);
    const row = [scaled[idx]!];
    const areas = [scaled[idx]!.area];
    let rowSum = scaled[idx]!.area;
    idx += 1;
    while (idx < scaled.length) {
      const next = scaled[idx]!;
      if (
        worstAspect([...areas, next.area], rowSum + next.area, side) >
        worstAspect(areas, rowSum, side)
      )
        break;
      row.push(next);
      areas.push(next.area);
      rowSum += next.area;
      idx += 1;
    }
    const step = placeRow(row, rowSum, rect, horizontal);
    result.push(...step.placed);
    rect = step.rest;
  }
  return result;
}
function extractSectionProps<TSource>(props: RepoMapProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _t,
    branch: _b,
    surface: _s,
    palette: _p,
    formatValue: _fv,
    labels: _l,
    selectedAgent: _sa,
    defaultSelectedAgent: _dsa,
    onSelectedAgentChange: _osac,
    onSelectFile: _osf,
    searchable: _sr,
    query: _q,
    defaultQuery: _dq,
    onQueryChange: _oqc,
    filterable: _fl,
    statusFilter: _sf,
    defaultStatusFilter: _dsf,
    onStatusFilterChange: _osfc,
    weightModes: _wm,
    weightMode: _wmo,
    defaultWeightMode: _dwm,
    onWeightModeChange: _owmc,
    depthOptions: _do,
    depth: _d,
    defaultDepth: _dd,
    onDepthChange: _odc,
    drillable: _dr,
    drilledFolder: _df,
    defaultDrilledFolder: _ddf,
    onDrilledFolderChange: _odfc,
    inspectable: _ins,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function useStageSize(ref: React.RefObject<HTMLDivElement | null>): { w: number; h: number } {
  const [size, setSize] = useState({ w: 680, h: 360 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sync = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0)
        setSize({ w: Math.round(rect.width), h: Math.round(rect.height) });
    };
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

interface TopBarsProps {
  props: RepoMapBaseProps;
  st: ReturnType<typeof useRepoMapState>;
  view: ReturnType<typeof useRepoView>;
  status: DataStatus;
  titleId: string;
  labels: RepoMapLabels;
  formatValue: (value: number) => string;
}

function RepoMapTopBars(p: TopBarsProps) {
  const isSuccess = p.status === "success";
  return (
    <>
      <RepoMapHeader
        titleId={p.titleId}
        title={p.props.title ?? p.labels.defaultTitle}
        branch={p.props.branch}
        showMetrics={isSuccess}
        changedCount={p.view.allEnriched.filter((f) => f.changed).length}
        totalCount={p.view.allEnriched.length}
        conflictCount={p.view.allEnriched.filter((f) => f.conflict).length}
        agents={p.view.agents}
        selectedAgentId={p.st.selectedAgentId}
        labels={p.labels}
        formatValue={p.formatValue}
        onToggleAgent={p.st.toggleAgent}
      />
      {isSuccess && (
        <RepoMapExtBar
          searchable={Boolean(p.props.searchable)}
          query={p.st.query}
          onQueryChange={p.st.setQuery}
          filterable={Boolean(p.props.filterable)}
          statusFilter={p.st.statusFilter}
          onStatusFilterChange={p.st.setStatusFilter}
          weightModes={p.props.weightModes}
          weightMode={p.st.weightMode}
          onWeightModeChange={p.st.setWeightMode}
          depthOptions={p.props.depthOptions}
          depth={p.st.depth}
          onDepthChange={(d) => {
            p.st.setDepth(d);
            p.st.setDrilledFolder(null);
          }}
          drilledFolder={p.st.drilledFolder}
          onClearDrill={() => p.st.setDrilledFolder(null)}
          labels={p.labels}
        />
      )}
    </>
  );
}

function RepoMapDataRegion({
  props,
  status,
  labels,
  stageProps,
}: {
  props: RepoMapBaseProps;
  status: DataStatus;
  labels: RepoMapLabels;
  stageProps: React.ComponentProps<typeof RepoMapStageRegion>;
}) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      skeletonRows={5}
      className="min-h-[260px]"
    >
      <RepoMapStageRegion {...stageProps} />
    </DataState>
  );
}

export function RepoMap<TSource = RepoMapData>(props: RepoMapProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.files.length === 0);
  const labels = useMemo(() => mergeRepoMapLabels(props.labels), [props.labels]);
  const formatValue = props.formatValue ?? defaultFormatRepoNumber;
  const titleId = useId();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const size = useStageSize(stageRef);
  const st = useRepoMapState(props);
  const view = useRepoView(data, props, st, size, labels);
  const folderProps = useFolderProps(props, st, view, labels, formatValue);

  return (
    <section
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="repo-map"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      className={cn("font-sans [&_*]:box-border", props.className)}
      {...extractSectionProps(props)}
    >
      <style>{repoMapStyles}</style>
      <RepoMapTopBars
        props={props}
        st={st}
        view={view}
        status={status}
        titleId={titleId}
        labels={labels}
        formatValue={formatValue}
      />
      <RepoMapDataRegion
        props={props}
        status={status}
        labels={labels}
        stageProps={{ ref: stageRef, titleId, st, view, size, folderProps, labels, formatValue }}
      />
    </section>
  );
}
