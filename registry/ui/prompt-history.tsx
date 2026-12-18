// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import {
  File,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Folder,
  GitCompare,
  Presentation,
  RotateCcw,
  Search,
  Star,
  X,
} from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

export const promptHistoryStyles = `
[data-slot="prompt-history"] {
  --ph-card: var(--ui-card, #ffffff); --ph-tray: transparent; --ph-strong: var(--ui-foreground, #000000);
  --ph-ink: rgba(0,0,0,0.88); --ph-text: rgba(0,0,0,0.61); --ph-muted: rgba(0,0,0,0.45);
  --ph-faint: rgba(0,0,0,0.28); --ph-edge: rgba(0,0,0,0.12); --ph-fill: rgba(0,0,0,0.045);
  --ph-chip: rgba(0,0,0,0.05); --ph-link: #83c7fe; --ph-rail: rgba(0,0,0,0.12);
  --ph-dot: #83c7fe; --ph-head: #0070d6; --ph-agent: rgba(0,96,226,0.78);
  --ph-tag: color-mix(in srgb, var(--ph-card), var(--ph-strong) 4%);
  --ph-failed-bg: rgba(240,68,56,0.09); --ph-failed-ink: #c4320a;
  --ph-ok-bg: rgba(31,168,85,0.12); --ph-ok-ink: #1a7f45;
  --ph-focus: rgba(0,96,226,0.7); --ph-dim: 0.5;
  --ph-shadow: 0 0 0 0.5px rgba(0,0,0,0.06), 0 1px 1px -1px rgba(0,0,0,0.1), 0 1px 2px 0 rgba(0,0,0,0.05);
  --ph-row: 30px; --ph-max: 440px; --ph-ease: cubic-bezier(0.32, 0.72, 0.24, 1);
  position: relative; width: 100%; border-radius: 12px; background: var(--ph-card);
  box-shadow: var(--ph-shadow); container: matt-ph / inline-size;
  font-size: 13px; line-height: 20px; color: var(--ph-text); text-align: left; font-variant-numeric: tabular-nums;
}
[data-slot="prompt-history"][data-surface="classic"] {
  --ph-tray: #f0f0f0; --ph-strong: #171717; --ph-ink: #171717; --ph-text: #6b6b6b; --ph-muted: #71717a;
  --ph-faint: #a1a1aa; --ph-edge: #e4e4e4; --ph-fill: #f3f3f3; --ph-chip: #f2f2f2; --ph-tag: #f5f5f5;
  --ph-rail: #d6d6d6; --ph-lift: 0 0 0 1px #ececec, 0 1px 2px rgba(0,0,0,0.04); --ph-row: 32px; --ph-max: 456px;
  padding: 4px; border-radius: 16px; background: var(--ph-tray); box-shadow: none; font-size: 14px; letter-spacing: -0.006em;
}
.dark [data-slot="prompt-history"], [data-theme="dark"] [data-slot="prompt-history"] {
  --ph-card: #1c1c1f; --ph-strong: #ffffff; --ph-ink: rgba(255,255,255,0.9); --ph-text: rgba(255,255,255,0.62);
  --ph-muted: rgba(255,255,255,0.48); --ph-faint: rgba(255,255,255,0.3); --ph-edge: rgba(255,255,255,0.12);
  --ph-fill: rgba(255,255,255,0.06); --ph-chip: rgba(255,255,255,0.07); --ph-link: #0190fe;
  --ph-rail: rgba(255,255,255,0.16); --ph-dot: #0190fe; --ph-head: #4fb0fe; --ph-agent: rgba(77,141,255,0.85);
  --ph-tag: color-mix(in srgb, var(--ph-card), var(--ph-strong) 6%); --ph-failed-bg: rgba(255,107,95,0.14);
  --ph-failed-ink: #ff8a7a; --ph-ok-bg: rgba(95,200,138,0.16); --ph-ok-ink: #6fd49a;
  --ph-focus: rgba(77,141,255,0.8); --ph-shadow: 0 0 0 0.5px rgba(255,255,255,0.1), 0 1px 2px 0 rgba(0,0,0,0.4);
}
.dark [data-slot="prompt-history"][data-surface="classic"],
[data-theme="dark"] [data-slot="prompt-history"][data-surface="classic"] {
  --ph-card: #232326; --ph-tray: #19191c; --ph-strong: #ededed; --ph-ink: #ededed; --ph-text: #a1a1a6;
  --ph-muted: #8a8a92; --ph-faint: #5c5c63; --ph-edge: #3a3a3f; --ph-fill: #2c2c30; --ph-chip: #2e2e32;
  --ph-tag: #2c2c30; --ph-rail: #45454b; --ph-lift: 0 0 0 1px #2a2a2e, 0 1px 2px rgba(0,0,0,0.3);
}
[data-slot="prompt-history-head"] { display: flex; align-items: center; gap: 8px; min-width: 0; padding: 12px 16px 6px 14px; }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-head"] { padding: 8px 10px 10px; }
[data-slot="prompt-history-mark"] { display: grid; flex: none; place-items: center; width: 16px; color: var(--ph-muted); }
[data-slot="prompt-history-title"] { flex: 0 0 auto; min-width: 0; overflow: hidden; font-weight: 500; color: var(--ph-strong); white-space: nowrap; text-overflow: ellipsis; }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-title"] { font-weight: 600; }
[data-slot="prompt-history-chat"] { flex: 1 1 0; min-width: 0; overflow: hidden; color: var(--ph-muted); white-space: nowrap; text-overflow: ellipsis; }
[data-slot="prompt-history-sum"] { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; margin-left: auto; font-size: 12px; line-height: 16px; color: var(--ph-muted); white-space: nowrap; }
[data-slot="prompt-history-toolbar"] { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 4px 14px 8px; border-bottom: 0.5px solid var(--ph-rail); }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-toolbar"] { padding: 0 10px 8px; border-bottom: 0; }
[data-slot="prompt-history-filter-btn"] { height: 22px; padding: 0 8px; border: 0; border-radius: 6px; background: transparent; font-size: 11.5px; font-weight: 500; color: var(--ph-muted); cursor: pointer; transition: background-color 150ms ease, color 150ms ease; }
[data-slot="prompt-history-filter-btn"][data-active="true"] { background: var(--ph-chip); color: var(--ph-strong); }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-filter-btn"] { border-radius: 999px; }
[data-slot="prompt-history-search"] { display: flex; align-items: center; gap: 5px; margin-left: auto; height: 24px; padding: 0 8px; border-radius: 6px; background: var(--ph-fill); min-width: 132px; max-width: 190px; }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-search"] { border-radius: 999px; background: var(--ph-card); box-shadow: inset 0 0 0 1px var(--ph-edge); }
[data-slot="prompt-history-list"] {
  position: relative; height: calc(var(--ph-rows, 1) * var(--ph-row) + 10px); max-height: var(--ph-max);
  transition: height 240ms var(--ph-ease); margin: 0; padding: 0 0 10px; overflow: hidden;
  overscroll-behavior: contain; list-style: none; scrollbar-width: thin; isolation: isolate;
}
[data-slot="prompt-history-list"][data-scrolls="true"] { overflow-y: auto; }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-list"] { height: calc(var(--ph-rows, 1) * var(--ph-row) + 8px); padding: 4px 0; border-radius: 12px; background: var(--ph-card); box-shadow: var(--ph-lift); }
[data-slot="prompt-history-rail"] { position: absolute; top: 0; left: 0; overflow: visible; pointer-events: none; }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-rail"] { top: 4px; }
[data-slot="prompt-history-line"] { fill: none; stroke: var(--ph-rail); stroke-width: 1.5; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 0; transition: stroke 240ms ease; }
[data-slot="prompt-history-line"][data-live="true"] { stroke: var(--ph-link); }
[data-slot="prompt-history-dot"] { fill: var(--ph-card); stroke: var(--ph-rail); stroke-width: 1.5; transition: fill 240ms ease, stroke 240ms ease, r 240ms var(--ph-ease); transform-box: fill-box; transform-origin: center; }
[data-slot="prompt-history-dot"][data-live="true"] { fill: var(--ph-dot); stroke: var(--ph-card); }
[data-slot="prompt-history-dot"][data-head="true"] { fill: var(--ph-head); stroke: var(--ph-card); }
[data-slot="prompt-history-row"] { position: relative; display: flex; align-items: center; gap: 8px; height: var(--ph-row); padding: 0 14px 0 var(--ph-gutter, 38px); color: var(--ph-ink); transition: padding-left 260ms var(--ph-ease); }
[data-slot="prompt-history-row"] > * { transition: opacity 240ms ease; }
[data-slot="prompt-history-row"]:not([data-live="true"]) > :not([data-slot="prompt-history-edit"]) { opacity: var(--ph-dim); }
[data-slot="prompt-history-row"]:not([data-live="true"]):has([data-slot="prompt-history-pill"]:is(:hover, :focus-visible)) > * { opacity: 0.85; }
[data-slot="prompt-history-agent"] { display: grid; flex: none; grid-template-columns: repeat(3, 3px); grid-auto-rows: 3px; gap: 1.5px; place-content: center; width: 16px; height: 16px; }
[data-slot="prompt-history-agent"] i { border-radius: 0.75px; background: var(--ph-agent); opacity: 0; }
[data-slot="prompt-history-agent"] i[data-on="true"] { opacity: 1; }
[data-slot="prompt-history-agent"][data-tone="purple"] { --ph-agent: #a651f0; }
[data-slot="prompt-history-agent"][data-tone="teal"] { --ph-agent: #13b3a0; }
[data-slot="prompt-history-agent"][data-tone="orange"] { --ph-agent: #f28a2e; }
[data-slot="prompt-history-agent"][data-tone="pink"] { --ph-agent: #ee3e9e; }
[data-slot="prompt-history-agent"][data-tone="green"] { --ph-agent: #5fc88a; }
[data-slot="prompt-history-pill"] { display: inline-flex; flex: 0 1 auto; align-items: center; gap: 6px; min-width: 0; height: 26px; margin: 0 -4px 0 -6px; padding: 0 6px; border: 0; border-radius: 7px; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; transition: background-color 150ms ease; }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-pill"] { height: 28px; margin-left: -8px; padding: 0 8px; border-radius: 999px; }
[data-slot="prompt-history-pill"][aria-disabled="true"] { cursor: default; }
[data-slot="prompt-history-pill"]:not([aria-disabled="true"]):is(:hover, :focus-visible) { background: var(--ph-fill); }
[data-slot="prompt-history"] button:focus-visible { outline: 2px solid var(--ph-focus); outline-offset: 2px; }
[data-slot="prompt-history-prompt"] { min-width: 0; overflow: hidden; color: var(--ph-ink); font-weight: 500; white-space: nowrap; text-overflow: ellipsis; }
[data-slot="prompt-history-row"][data-status="stopped"] [data-slot="prompt-history-prompt"] { color: var(--ph-muted); }
[data-slot="prompt-history-pen"] { display: grid; flex: none; place-items: center; width: 12px; color: var(--ph-muted); opacity: 0; transform: translateX(-2px); transition: opacity 150ms ease, transform 150ms ease; }
[data-slot="prompt-history-pill"]:is(:hover, :focus-visible) [data-slot="prompt-history-pen"] { opacity: 1; transform: none; }
[data-slot="prompt-history-meta"] { display: flex; flex: none; align-items: center; gap: 8px; margin-left: auto; padding-left: 4px; font-size: 12px; line-height: 16px; color: var(--ph-muted); white-space: nowrap; }
[data-slot="prompt-history-version"], [data-slot="prompt-history-badge"] { flex: none; height: 18px; padding: 0 6px; border-radius: 5px; background: var(--ph-chip); font-size: 11px; font-weight: 500; line-height: 18px; color: var(--ph-text); }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-version"],
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-badge"] { height: 20px; padding: 0 8px; border-radius: 999px; font-size: 11.5px; line-height: 20px; }
[data-slot="prompt-history-badge"] { background: var(--ph-failed-bg); color: var(--ph-failed-ink); }
[data-slot="prompt-history-files"] { position: relative; display: inline-flex; flex: 0 1 auto; align-items: center; gap: 5px; min-width: 0; height: 22px; padding: 0 7px 0 4px; overflow: hidden; border-radius: 6px; background: var(--ph-tag); color: var(--ph-text); font-weight: 500; }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-files"] { height: 24px; padding: 0 9px 0 6px; border-radius: 999px; }
[data-slot="prompt-history-file"] { display: flex; min-width: 0; max-width: 124px; }
[data-slot="prompt-history-cost"] { min-width: 36px; text-align: right; color: var(--ph-faint); }
[data-slot="prompt-history-edit"] { display: flex; flex: 1; align-items: center; gap: 4px; min-width: 0; height: 26px; margin: 0 -4px 0 -6px; padding: 0 3px 0 6px; border-radius: 7px; background: var(--ph-fill); box-shadow: inset 0 0 0 0.5px transparent; transition: box-shadow 150ms ease; }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-edit"] { height: 28px; margin-left: -8px; padding: 0 4px 0 8px; border-radius: 999px; }
[data-slot="prompt-history-edit"]:focus-within { box-shadow: inset 0 0 0 0.5px var(--ph-edge); }
[data-slot="prompt-history-send"] { display: grid; flex: none; place-items: center; width: 20px; height: 20px; border: 0; border-radius: 5px; background: var(--ph-strong); color: var(--ph-card); cursor: pointer; transition: opacity 150ms ease, transform 150ms ease; }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-send"] { width: 22px; height: 22px; border-radius: 999px; }
[data-slot="prompt-history-send"]:disabled { opacity: 0.2; cursor: default; }
[data-slot="prompt-history-diff"] { border-top: 0.5px solid var(--ph-rail); padding: 10px 14px 12px; font-size: 12px; }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-diff"] { margin-top: 4px; border-top: 0; border-radius: 12px; background: var(--ph-card); box-shadow: var(--ph-lift); }
[data-slot="prompt-history-diff-add"] { border-radius: 4px; margin: 0 2px; padding: 1px 4px; background: var(--ph-ok-bg); color: var(--ph-ok-ink); }
[data-slot="prompt-history-diff-del"] { border-radius: 4px; margin: 0 2px; padding: 1px 4px; background: var(--ph-failed-bg); color: var(--ph-failed-ink); text-decoration: line-through; }
@container matt-ph (max-width: 420px) {
  [data-slot="prompt-history-chat"], [data-slot="prompt-history-file"], [data-slot="prompt-history-cost"], [data-slot="prompt-history-versions"] { display: none; }
  [data-slot="prompt-history-pill"] { min-width: min(7em, 40%); }
  [data-slot="prompt-history-files"] { padding-right: 5px; }
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-ph-draw { from { stroke-dashoffset: 1; } }
  @keyframes matt-ph-pop { from { opacity: 0; transform: scale(0.4); } }
  @keyframes matt-ph-rise { from { opacity: 0; transform: translateY(4px); } }
  @keyframes matt-ph-blur { from { opacity: 0; filter: blur(4px); } }
  @keyframes matt-ph-shine { from { background-position: 100% 0; } to { background-position: 0 0; } }
  @keyframes matt-ph-twinkle { 0%, 100% { opacity: 1; } 50% { opacity: 0.2; } }
  [data-slot="prompt-history-line"] { animation: matt-ph-draw 260ms var(--ph-ease) both; }
  [data-slot="prompt-history-line"][data-fork="true"] { animation-duration: 460ms; }
  [data-slot="prompt-history-dot"] { animation: matt-ph-pop 200ms var(--ph-ease) both; }
  [data-slot="prompt-history-row"] { animation: matt-ph-rise 220ms var(--ph-ease) both; }
  [data-slot="prompt-history-version"], [data-slot="prompt-history-files"], [data-slot="prompt-history-edit"] { animation: matt-ph-blur 260ms var(--ph-ease) both; }
  [data-slot="prompt-history-agent"][data-busy="true"] i[data-on="true"] { animation: matt-ph-twinkle 1.2s ease-in-out infinite both; }
  [data-slot="prompt-history-prompt"][data-writing="true"] {
    background: linear-gradient(90deg, var(--ph-ink) 0 40%, var(--ph-faint) 50%, var(--ph-ink) 60% 100%) 0 0 / 250% 100%;
    -webkit-background-clip: text; background-clip: text; color: transparent; animation: matt-ph-shine 900ms linear infinite;
  }
  [data-slot="prompt-history-files"][data-writing="true"]::after {
    content: ""; position: absolute; inset: 0; pointer-events: none;
    background: linear-gradient(90deg, transparent 30%, color-mix(in srgb, var(--ph-card) 70%, transparent) 50%, transparent 70%) 0 0 / 250% 100%;
    animation: matt-ph-shine 1.1s linear infinite;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="prompt-history"] *, [data-slot="prompt-history"] *::before, [data-slot="prompt-history"] *::after { animation: none !important; transition: none !important; }
}`;
export type PromptTurnStatus = "writing" | "done" | "failed" | "stopped";

export type PromptHistorySurface = "clean" | "classic";

export type PromptHistoryFilter = "all" | "active" | "files" | "pinned";

export interface PromptTurn {
  id: string;
  prompt: string;
  parent?: string;
  status?: PromptTurnStatus;
  files?: readonly string[];
  cost?: number;
  model?: string;
  tokens?: number;
  timestamp?: string;
}

export interface PromptAgent {
  id: string;
  name: string;
}

export interface PromptDraft {
  id: string;
  text: string;
}

export interface PromptHistoryProps extends Omit<ComponentProps<"div">, "children"> {
  turns: readonly PromptTurn[];
  head?: string;
  onEdit?: (turn: PromptTurn, prompt: string) => void;
  onOpen?: (turn: PromptTurn) => void;
  draft?: PromptDraft | null;
  agent?: PromptAgent;
  chat?: string;
  fileIcon?: (name: string) => ReactNode;
  formatCost?: (amount: number) => string;
  title?: string;
  surface?: PromptHistorySurface;
  searchable?: boolean;
  filterable?: boolean;
  comparable?: boolean;
  pinnedIds?: readonly string[];
  onTogglePin?: (turn: PromptTurn) => void;
  onRetry?: (turn: PromptTurn) => void;
}
function PromptInlineEditor(props: {
  initialText: string;
  draftText?: string;
  focusOnMount: boolean;
  onSubmit: (text: string) => void;
  onCancel: () => void;
}) {
  const { initialText, draftText, focusOnMount, onSubmit, onCancel } = props;
  const [value, setValue] = useState(draftText ?? initialText);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const displayValue = draftText ?? value;
  const changed = displayValue.trim().length > 0 && displayValue.trim() !== initialText.trim();

  useEffect(() => {
    if (focusOnMount) inputRef.current?.focus();
  }, [focusOnMount]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!changed) return;
    onSubmit(displayValue.trim());
  };

  return (
    <form data-slot="prompt-history-edit" onSubmit={handleSubmit}>
      <input
        ref={inputRef}
        aria-label="编辑提示词"
        dir="auto"
        value={displayValue}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            onCancel();
          }
        }}
        className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-inherit font-medium outline-none"
        style={{ color: "var(--ph-ink)" }}
      />
      <button
        type="submit"
        disabled={!changed}
        data-slot="prompt-history-send"
        aria-label="作为新版本发送"
      >
        <SendArrowGlyph />
      </button>
    </form>
  );
}
const FILTER_OPTIONS: readonly { id: PromptHistoryFilter; label: string }[] = [
  { id: "all", label: "全部" },
  { id: "active", label: "当前分支" },
  { id: "files", label: "含变更文件" },
  { id: "pinned", label: "已收藏" },
];

function PromptHistoryToolbar(props: {
  searchable: boolean;
  filterable: boolean;
  showPinnedFilter: boolean;
  filter: PromptHistoryFilter;
  query: string;
  onFilterChange: (next: PromptHistoryFilter) => void;
  onQueryChange: (next: string) => void;
}) {
  const { searchable, filterable, showPinnedFilter, filter, query, onFilterChange, onQueryChange } =
    props;
  if (!searchable && !filterable) return null;
  const visibleFilters = FILTER_OPTIONS.filter((opt) => opt.id !== "pinned" || showPinnedFilter);

  return (
    <div data-slot="prompt-history-toolbar">
      {filterable && (
        <fieldset
          aria-label="分支筛选"
          className="m-0 flex flex-wrap items-center gap-1 border-0 p-0"
        >
          {visibleFilters.map((opt) => (
            <button
              key={opt.id}
              type="button"
              data-slot="prompt-history-filter-btn"
              data-active={filter === opt.id ? "true" : undefined}
              onClick={() => onFilterChange(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </fieldset>
      )}
      {searchable && (
        <label data-slot="prompt-history-search">
          <Search aria-hidden="true" className="size-3 shrink-0 opacity-55" />
          <input
            type="search"
            aria-label="搜索提示词或文件"
            placeholder="搜索提示词或文件"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            className="w-full min-w-0 border-0 bg-transparent p-0 text-[12px] outline-none"
            style={{ color: "var(--ph-ink)" }}
          />
        </label>
      )}
    </div>
  );
}

function DiffTokensParagraph({
  tokens,
}: {
  tokens: ReturnType<typeof computePromptDiff>["tokens"];
}) {
  return (
    <p className="m-0 leading-relaxed" style={{ color: "var(--ph-ink)" }}>
      {tokens.map((tok, idx) => {
        if (tok.type === "add") {
          return (
            <ins key={idx} data-slot="prompt-history-diff-add" className="no-underline">
              {tok.text}
            </ins>
          );
        }
        if (tok.type === "del") {
          return (
            <del key={idx} data-slot="prompt-history-diff-del">
              {tok.text}
            </del>
          );
        }
        return <span key={idx}>{tok.text}</span>;
      })}
    </p>
  );
}

function DiffPanelHeader(props: {
  version: number | null;
  onClose: () => void;
  onOpenTarget?: () => void;
}) {
  return (
    <div className="mb-1.5 flex items-center justify-between gap-2">
      <span
        className="inline-flex items-center gap-1.5 font-medium"
        style={{ color: "var(--ph-strong)" }}
      >
        <GitCompare aria-hidden="true" className="size-3.5" />
        <span>版本对比</span>
        <span style={{ color: "var(--ph-muted)" }}>
          原版本 → {props.version ? `v${props.version}` : "分支版本"}
        </span>
      </span>
      <div className="flex items-center gap-2">
        {props.onOpenTarget && (
          <button
            type="button"
            onClick={props.onOpenTarget}
            className="cursor-pointer rounded px-1.5 py-0.5 text-[11px] font-medium hover:bg-[var(--ph-fill)]"
            style={{ color: "var(--ph-head)" }}
          >
            切换到此分支
          </button>
        )}
        <button
          type="button"
          aria-label="关闭对比"
          onClick={props.onClose}
          className="inline-flex size-5 cursor-pointer items-center justify-center rounded hover:bg-[var(--ph-fill)]"
          style={{ color: "var(--ph-muted)" }}
        >
          <X className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

function PromptDiffPanel(props: {
  baseTurn: PromptTurn;
  targetTurn: PromptTurn;
  version: number | null;
  formatCost: (amount: number) => string;
  onClose: () => void;
  onOpenTarget?: () => void;
}) {
  const { baseTurn, targetTurn, version, formatCost, onClose, onOpenTarget } = props;
  const diff = computePromptDiff(baseTurn, targetTurn);

  return (
    <section data-slot="prompt-history-diff" aria-label="版本对比">
      <DiffPanelHeader version={version} onClose={onClose} onOpenTarget={onOpenTarget} />
      <DiffTokensParagraph tokens={diff.tokens} />
      <div
        className="mt-2 flex flex-wrap items-center gap-3 text-[11px]"
        style={{ color: "var(--ph-muted)" }}
      >
        {diff.addedFiles.length > 0 && <span>新增文件：{diff.addedFiles.join("、")}</span>}
        {diff.removedFiles.length > 0 && <span>移除文件：{diff.removedFiles.join("、")}</span>}
        {diff.costDelta !== null && (
          <span>
            费用变化：{diff.costDelta >= 0 ? "+" : "-"}
            {formatCost(Math.abs(diff.costDelta))}
          </span>
        )}
      </div>
    </section>
  );
}
interface LaidOutTurn {
  turn: PromptTurn;
  rowIndex: number;
  lane: number;
  version: number | null;
  isLive: boolean;
  isHead: boolean;
  branchLeaf: PromptTurn;
  siblingOriginId: string | null;
}

interface RailEdge {
  key: string;
  d: string;
  isLive: boolean;
  isFork: boolean;
}

interface RailNodeDot {
  id: string;
  cx: number;
  cy: number;
  isLive: boolean;
  isHead: boolean;
}

interface PromptGraphLayout {
  rows: LaidOutTurn[];
  edges: RailEdge[];
  dots: RailNodeDot[];
  laneCount: number;
  versionCount: number;
  railWidth: number;
  gutter: number;
  totalHeight: number;
  headId: string | null;
}

interface DiffToken {
  type: "same" | "add" | "del";
  text: string;
}

interface VersionDiffSummary {
  baseTurn: PromptTurn;
  targetTurn: PromptTurn;
  tokens: DiffToken[];
  addedFiles: string[];
  removedFiles: string[];
  costDelta: number | null;
}

function formatDefaultPromptCost(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

function collectLiveAncestors(
  turnMap: Map<string, PromptTurn>,
  headId: string | null,
): Set<string> {
  const live = new Set<string>();
  let cursor = headId;
  let guard = 0;
  while (cursor && !live.has(cursor) && guard < turnMap.size + 1) {
    live.add(cursor);
    cursor = turnMap.get(cursor)?.parent ?? null;
    guard += 1;
  }
  return live;
}

function findBranchLeaf(
  startTurn: PromptTurn,
  childrenMap: Map<string, PromptTurn[]>,
  laneMap: Map<string, number>,
): PromptTurn {
  const lane = laneMap.get(startTurn.id) ?? 0;
  let cursor = startTurn;
  const visited = new Set<string>([cursor.id]);
  while (true) {
    const children = childrenMap.get(cursor.id) ?? [];
    const sameLane = children.find((c) => laneMap.get(c.id) === lane && !visited.has(c.id));
    if (!sameLane) break;
    visited.add(sameLane.id);
    cursor = sameLane;
  }
  return cursor;
}

function assignLanesAndVersions(turns: readonly PromptTurn[]) {
  const laneMap = new Map<string, number>();
  const versionMap = new Map<string, number | null>();
  const siblingOriginMap = new Map<string, string | null>();
  const firstChildByParent = new Map<string, PromptTurn>();
  const childrenMap = new Map<string, PromptTurn[]>();

  let nextLane = 1;
  let versionCount = turns.length > 0 ? 1 : 0;

  for (const turn of turns) {
    const parentKey = turn.parent ?? "__root__";
    const siblings = childrenMap.get(parentKey) ?? [];
    siblings.push(turn);
    childrenMap.set(parentKey, siblings);

    const firstSibling = firstChildByParent.get(parentKey);
    if (!firstSibling) {
      firstChildByParent.set(parentKey, turn);
      const inheritedLane = turn.parent ? (laneMap.get(turn.parent) ?? 0) : 0;
      laneMap.set(turn.id, inheritedLane);
      versionMap.set(turn.id, null);
      siblingOriginMap.set(turn.id, null);
    } else {
      laneMap.set(turn.id, nextLane);
      nextLane += 1;
      versionCount += 1;
      versionMap.set(turn.id, versionCount);
      siblingOriginMap.set(turn.id, firstSibling.id);
    }
  }

  return { laneMap, versionMap, siblingOriginMap, childrenMap, laneCount: nextLane, versionCount };
}

function buildEdgePath(px: number, py: number, cx: number, cy: number, rowHeight: number): string {
  if (px === cx) return `M${px} ${py}V${cy}`;
  const midY = Number((py + rowHeight * 0.5).toFixed(1));
  const c2y = Number((py + rowHeight * 0.4).toFixed(1));
  const bendEndY = Number((py + rowHeight * 0.85).toFixed(1));
  if (cy <= bendEndY) {
    return `M${px} ${py}C${px} ${midY} ${cx} ${c2y} ${cx} ${cy}`;
  }
  return `M${px} ${py}C${px} ${midY} ${cx} ${c2y} ${cx} ${bendEndY}V${cy}`;
}

function buildRailEdges(
  rows: readonly LaidOutTurn[],
  rowIdxMap: Map<string, number>,
  laneMap: Map<string, number>,
  liveSet: Set<string>,
  rowHeight: number,
): RailEdge[] {
  const edges: RailEdge[] = [];
  for (const row of rows) {
    const parentId = row.turn.parent;
    if (!parentId || !rowIdxMap.has(parentId)) continue;
    const pIdx = rowIdxMap.get(parentId)!;
    const px = 22 + (laneMap.get(parentId) ?? 0) * 14;
    const py = pIdx * rowHeight + rowHeight / 2;
    const cx = 22 + row.lane * 14;
    const cy = row.rowIndex * rowHeight + rowHeight / 2;
    edges.push({
      key: `${parentId}->${row.turn.id}`,
      d: buildEdgePath(px, py, cx, cy, rowHeight),
      isLive: liveSet.has(parentId) && liveSet.has(row.turn.id),
      isFork: px !== cx,
    });
  }
  return edges;
}

function buildPromptGraphLayout(
  turns: readonly PromptTurn[],
  headProp: string | undefined,
  rowHeight: number,
): PromptGraphLayout {
  const turnMap = new Map(turns.map((t) => [t.id, t]));
  const headId =
    headProp && turnMap.has(headProp) ? headProp : (turns[turns.length - 1]?.id ?? null);
  const liveSet = collectLiveAncestors(turnMap, headId);
  const { laneMap, versionMap, siblingOriginMap, childrenMap, laneCount, versionCount } =
    assignLanesAndVersions(turns);

  const rowIdxMap = new Map(turns.map((t, idx) => [t.id, idx]));
  const rows: LaidOutTurn[] = turns.map((turn, idx) => ({
    turn,
    rowIndex: idx,
    lane: laneMap.get(turn.id) ?? 0,
    version: versionMap.get(turn.id) ?? null,
    isLive: liveSet.has(turn.id),
    isHead: turn.id === headId,
    branchLeaf: findBranchLeaf(turn, childrenMap, laneMap),
    siblingOriginId: siblingOriginMap.get(turn.id) ?? null,
  }));

  const edges = buildRailEdges(rows, rowIdxMap, laneMap, liveSet, rowHeight);
  const dots: RailNodeDot[] = rows.map((row) => ({
    id: row.turn.id,
    cx: 22 + row.lane * 14,
    cy: row.rowIndex * rowHeight + rowHeight / 2,
    isLive: row.isLive,
    isHead: row.isHead,
  }));

  const safeLanes = Math.max(1, laneCount);
  const railWidth = safeLanes * 14 + 22;
  return {
    rows,
    edges,
    dots,
    laneCount: safeLanes,
    versionCount,
    railWidth,
    gutter: railWidth + 2,
    totalHeight: rows.length * rowHeight,
    headId,
  };
}

function matchesTurnFilter(
  turn: PromptTurn,
  filter: PromptHistoryFilter,
  liveSet: ReadonlySet<string>,
  pinnedSet: ReadonlySet<string>,
): boolean {
  if (filter === "active") return liveSet.has(turn.id);
  if (filter === "files") return Boolean(turn.files && turn.files.length > 0);
  if (filter === "pinned") return pinnedSet.has(turn.id);
  return true;
}

function matchesTurnQuery(turn: PromptTurn, normalized: string): boolean {
  if (!normalized) return true;
  const parts = [turn.prompt, turn.model ?? "", ...(turn.files ?? [])];
  return parts.join(" ").toLowerCase().includes(normalized);
}

function filterPromptTurns(
  turns: readonly PromptTurn[],
  headProp: string | undefined,
  filter: PromptHistoryFilter,
  query: string,
  pinnedSet: ReadonlySet<string>,
): PromptTurn[] {
  const turnMap = new Map(turns.map((t) => [t.id, t]));
  const headId =
    headProp && turnMap.has(headProp) ? headProp : (turns[turns.length - 1]?.id ?? null);
  const liveSet = collectLiveAncestors(turnMap, headId);
  const normalized = query.trim().toLowerCase();

  return turns.filter(
    (turn) =>
      matchesTurnFilter(turn, filter, liveSet, pinnedSet) && matchesTurnQuery(turn, normalized),
  );
}

function tokenizeText(text: string): string[] {
  return text.trim().match(/[\u4e00-\u9fa5]|[A-Za-z0-9_.-]+|\s+|[^\s]/g) ?? [];
}

function buildLcsMatrix(a: readonly string[], b: readonly string[]): number[][] {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array.from({ length: n + 1 }, () => 0),
  );
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      dp[i]![j] = a[i] === b[j] ? dp[i + 1]![j + 1]! + 1 : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
    }
  }
  return dp;
}

function pushMergedToken(tokens: DiffToken[], type: DiffToken["type"], text: string) {
  const prev = tokens[tokens.length - 1];
  if (prev && prev.type === type) {
    prev.text += text;
  } else {
    tokens.push({ type, text });
  }
}

function backtrackLcs(a: readonly string[], b: readonly string[], dp: number[][]): DiffToken[] {
  const tokens: DiffToken[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      pushMergedToken(tokens, "same", a[i]!);
      i += 1;
      j += 1;
    } else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) {
      pushMergedToken(tokens, "del", a[i]!);
      i += 1;
    } else {
      pushMergedToken(tokens, "add", b[j]!);
      j += 1;
    }
  }
  while (i < a.length) pushMergedToken(tokens, "del", a[i++]!);
  while (j < b.length) pushMergedToken(tokens, "add", b[j++]!);
  return tokens;
}

function computePromptDiff(baseTurn: PromptTurn, targetTurn: PromptTurn): VersionDiffSummary {
  const a = tokenizeText(baseTurn.prompt);
  const b = tokenizeText(targetTurn.prompt);
  const tokens = backtrackLcs(a, b, buildLcsMatrix(a, b));
  const baseFiles = new Set(baseTurn.files ?? []);
  const targetFiles = new Set(targetTurn.files ?? []);
  const addedFiles = [...targetFiles].filter((f) => !baseFiles.has(f));
  const removedFiles = [...baseFiles].filter((f) => !targetFiles.has(f));
  const hasBothCosts = typeof baseTurn.cost === "number" && typeof targetTurn.cost === "number";
  const costDelta = hasBothCosts ? targetTurn.cost! - baseTurn.cost! : null;

  return { baseTurn, targetTurn, tokens, addedFiles, removedFiles, costDelta };
}
const TONES = ["blue", "purple", "teal", "orange", "pink", "green"] as const;

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function buildPixelBits(seed: number): boolean[] {
  const bits: boolean[] = [];
  let active = 0;
  for (let row = 0; row < 3; row += 1) {
    const left = ((seed >> (row * 2)) & 1) === 1;
    const center = ((seed >> (row * 2 + 1)) & 1) === 1;
    bits.push(left, center, left);
    active += (left ? 2 : 0) + (center ? 1 : 0);
  }
  if (active < 4) {
    bits[1] = true;
    bits[3] = true;
    bits[4] = true;
    bits[5] = true;
  }
  return bits;
}

function PromptAgentPixelMark({
  agentId,
  turnId,
  busy,
}: {
  agentId: string;
  turnId: string;
  busy: boolean;
}) {
  const seed = hashString(`${agentId}:${turnId}`);
  const tone = TONES[seed % TONES.length] ?? "blue";
  const bits = buildPixelBits(seed >> 3);

  return (
    <span
      data-slot="prompt-history-agent"
      data-tone={tone}
      data-busy={busy ? "true" : undefined}
      aria-hidden="true"
    >
      {bits.map((on, idx) => {
        const delay = ((Math.floor(idx / 3) + (idx % 3)) * 120).toString();
        return (
          <i key={idx} data-on={on ? "true" : undefined} style={{ animationDelay: `${delay}ms` }} />
        );
      })}
    </span>
  );
}

function PromptHistoryHeaderMark() {
  return (
    <span data-slot="prompt-history-mark" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path
          d="M5 2.5v11"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.45"
        />
        <path
          d="M5 8c0 2 1.6 2.6 3.2 2.6H9"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.45"
        />
        <rect x="2.75" y="2.75" width="4.5" height="4.5" rx="1.5" fill="currentColor" />
        <rect x="9" y="8.35" width="4.5" height="4.5" rx="1.5" fill="currentColor" />
      </svg>
    </span>
  );
}

function EditPencilGlyph() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M7.6 2.3 9.7 4.4M2 10l.5-2.3 5.6-5.6a1 1 0 0 1 1.4 0l.7.7a1 1 0 0 1 0 1.4L4.6 9.8Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BranchOpenGlyph() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M3 2.5v4.2c0 1.2 1 2.1 2.1 2.1H9.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M7.6 6.8 9.6 8.8l-2 2"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SendArrowGlyph() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M6 10V2.4M2.8 5.4 6 2.2l3.2 3.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function splitFileName(name: string): { base: string; ext: string } {
  if (name.endsWith("/")) return { base: name, ext: "" };
  const dot = name.lastIndexOf(".");
  if (dot <= 0 || dot === name.length - 1) return { base: name, ext: "" };
  return { base: name.slice(0, dot), ext: name.slice(dot) };
}

const DOC_EXTS = new Set([".doc", ".docx", ".md"]);
const SHEET_EXTS = new Set([".xls", ".xlsx", ".csv"]);
const SLIDE_EXTS = new Set([".ppt", ".pptx"]);
const CODE_EXTS = new Set([".ts", ".tsx", ".js", ".json", ".css"]);

function FigmaMiniGlyph() {
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <circle cx="9.2" cy="7" r="2.2" fill="#1abcfe" />
      <path d="M4.8 9.2h2.2v2.2a2.2 2.2 0 1 1-2.2-2.2Z" fill="#0acf83" />
      <path d="M4.8 4.8h2.2v4.4H4.8a2.2 2.2 0 1 1 0-4.4Z" fill="#a259ff" />
      <path d="M4.8 2.6h2.2v2.2H4.8a1.1 1.1 0 1 1 0-2.2Z" fill="#f24e1e" />
      <path d="M7 2.6h2.2a1.1 1.1 0 1 1 0 2.2H7V2.6Z" fill="#ff7262" />
    </svg>
  );
}

function renderBuiltInFileIcon(name: string): ReactNode {
  if (name.endsWith("/")) return <Folder className="size-3.5 text-amber-500" />;
  const ext = splitFileName(name).ext.toLowerCase();
  if (DOC_EXTS.has(ext)) return <FileText className="size-3.5 text-blue-500" />;
  if (SHEET_EXTS.has(ext)) return <FileSpreadsheet className="size-3.5 text-emerald-500" />;
  if (SLIDE_EXTS.has(ext)) return <Presentation className="size-3.5 text-orange-500" />;
  if (ext === ".pdf") return <FileText className="size-3.5 text-rose-500" />;
  if (ext === ".fig") return <FigmaMiniGlyph />;
  if (CODE_EXTS.has(ext)) return <FileCode2 className="size-3.5 text-sky-500" />;
  return <File className="size-3.5 opacity-60" />;
}
function PromptRailSvg({ layout }: { layout: PromptGraphLayout }) {
  return (
    <svg
      data-slot="prompt-history-rail"
      width={layout.railWidth}
      height={layout.totalHeight}
      aria-hidden="true"
    >
      {layout.edges.map((edge) => (
        <path
          key={edge.key}
          data-slot="prompt-history-line"
          data-live={edge.isLive ? "true" : undefined}
          data-fork={edge.isFork ? "true" : undefined}
          d={edge.d}
          pathLength={1}
        />
      ))}
      {layout.dots.map((dot) => (
        <circle
          key={dot.id}
          data-slot="prompt-history-dot"
          data-live={dot.isLive ? "true" : undefined}
          data-head={dot.isHead ? "true" : undefined}
          cx={dot.cx}
          cy={dot.cy}
          r={dot.isHead ? 4.5 : 3.5}
        />
      ))}
    </svg>
  );
}

function resolveKeyTarget(key: string, rowIndex: number, count: number): number {
  if (key === "ArrowDown") return Math.min(count - 1, rowIndex + 1);
  if (key === "ArrowUp") return Math.max(0, rowIndex - 1);
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return -1;
}

function BoundPromptRow(props: {
  row: LaidOutTurn;
  rootProps: PromptHistoryProps;
  activeTabId: string | null;
  editingId: string | null;
  pinnedSet: ReadonlySet<string>;
  formatCost: (amount: number) => string;
  onStartEdit: () => void;
  onSubmitEdit: (text: string) => void;
  onCancelEdit: () => void;
  onStepKey: (event: KeyboardEvent<HTMLButtonElement>) => void;
  bindNode: (node: HTMLButtonElement | null) => void;
  onCompare: (row: LaidOutTurn) => void;
}) {
  const { row, rootProps, activeTabId, editingId, pinnedSet, formatCost } = props;
  const agent = rootProps.agent ?? { id: "assistant", name: "Assistant" };
  const draft = rootProps.draft;

  return (
    <PromptHistoryRow
      row={row}
      agentId={agent.id}
      agentName={agent.name}
      tabStop={activeTabId === row.turn.id}
      isEditing={editingId === row.turn.id || draft?.id === row.turn.id}
      draftText={draft?.id === row.turn.id ? draft.text : undefined}
      canEdit={Boolean(rootProps.onEdit)}
      canOpen={Boolean(rootProps.onOpen)}
      isPinned={pinnedSet.has(row.turn.id)}
      comparable={Boolean(rootProps.comparable)}
      formatCost={formatCost}
      fileIcon={rootProps.fileIcon}
      onStartEdit={props.onStartEdit}
      onSubmitEdit={props.onSubmitEdit}
      onCancelEdit={props.onCancelEdit}
      onOpenBranch={() => rootProps.onOpen?.(row.branchLeaf)}
      onKeyDown={props.onStepKey}
      bindNode={props.bindNode}
      onTogglePin={rootProps.onTogglePin}
      onCompare={props.onCompare}
      onRetry={rootProps.onRetry}
    />
  );
}

interface PromptHistoryListProps {
  headingId: string;
  layout: PromptGraphLayout;
  totalTurnCount: number;
  rootProps: PromptHistoryProps;
  editingId: string | null;
  focusId: string | null;
  pinnedSet: ReadonlySet<string>;
  formatCost: (amount: number) => string;
  setEditingId: (id: string | null) => void;
  setFocusId: (id: string) => void;
  onCompare: (row: LaidOutTurn) => void;
}

function computeActiveTabId(layout: PromptGraphLayout, focusId: string | null): string | null {
  const hasFocus = focusId !== null && layout.rows.some((r) => r.turn.id === focusId);
  return hasFocus ? focusId : (layout.headId ?? layout.rows[0]?.turn.id ?? null);
}

function stepPromptRowFocus(
  event: KeyboardEvent<HTMLButtonElement>,
  idx: number,
  rows: readonly LaidOutTurn[],
  pillMap: Record<string, HTMLButtonElement | null>,
  setFocusId: (id: string) => void,
) {
  const nextIdx = resolveKeyTarget(event.key, idx, rows.length);
  const target = nextIdx >= 0 && nextIdx !== idx ? rows[nextIdx] : undefined;
  if (!target) return;
  event.preventDefault();
  setFocusId(target.turn.id);
  pillMap[target.turn.id]?.focus();
}

function PromptHistoryFilledList(props: PromptHistoryListProps) {
  const { headingId, layout, rootProps, editingId, focusId, pinnedSet, formatCost } = props;
  const pillRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const activeTabId = computeActiveTabId(layout, focusId);
  const listStyle = {
    "--ph-rows": layout.rows.length,
    "--ph-gutter": `${layout.gutter}px`,
  } as CSSProperties;

  return (
    <ol
      data-slot="prompt-history-list"
      data-scrolls={layout.rows.length > 14 ? "true" : undefined}
      aria-labelledby={headingId}
      style={listStyle}
    >
      <PromptRailSvg layout={layout} />
      {layout.rows.map((row) => (
        <BoundPromptRow
          key={row.turn.id}
          row={row}
          rootProps={rootProps}
          activeTabId={activeTabId}
          editingId={editingId}
          pinnedSet={pinnedSet}
          formatCost={formatCost}
          onStartEdit={() => props.setEditingId(row.turn.id)}
          onSubmitEdit={(text) => {
            props.setEditingId(null);
            rootProps.onEdit?.(row.turn, text);
          }}
          onCancelEdit={() => {
            props.setEditingId(null);
            window.requestAnimationFrame(() => pillRefs.current[row.turn.id]?.focus());
          }}
          onStepKey={(e) =>
            stepPromptRowFocus(e, row.rowIndex, layout.rows, pillRefs.current, props.setFocusId)
          }
          bindNode={(node) => {
            pillRefs.current[row.turn.id] = node;
          }}
          onCompare={props.onCompare}
        />
      ))}
    </ol>
  );
}

function PromptHistoryList(props: PromptHistoryListProps) {
  if (props.layout.rows.length === 0) {
    return (
      <p className="m-0 px-4 py-7 text-center text-[13px]" style={{ color: "var(--ph-muted)" }}>
        {props.totalTurnCount === 0 ? "暂无提示词历史" : "当前筛选条件下无匹配提示词"}
      </p>
    );
  }
  return <PromptHistoryFilledList {...props} />;
}
function PromptFilesBadge({
  files,
  writing,
  fileIcon,
}: {
  files: readonly string[];
  writing: boolean;
  fileIcon?: (name: string) => ReactNode;
}) {
  if (files.length === 0) return null;
  const { base, ext } = splitFileName(files[0]!);
  const more = files.length - 1;

  return (
    <span
      data-slot="prompt-history-files"
      data-writing={writing ? "true" : undefined}
      title={files.join("\n")}
    >
      <span className="flex shrink-0 items-center gap-0.5">
        {files.slice(0, 2).map((file) => (
          <span key={file} className="grid size-3.5 place-items-center">
            {fileIcon?.(file) ?? renderBuiltInFileIcon(file)}
          </span>
        ))}
      </span>
      <span data-slot="prompt-history-file" dir="auto">
        <span className="min-w-0 truncate">{base}</span>
        {ext && <span className="shrink-0">{ext}</span>}
      </span>
      {more > 0 && <span style={{ color: "var(--ph-faint)" }}>+{more}</span>}
    </span>
  );
}

function PromptRowActionButtons(props: {
  canCompare: boolean;
  canRetry: boolean;
  canPin: boolean;
  isPinned: boolean;
  onCompare?: () => void;
  onRetry?: () => void;
  onTogglePin?: () => void;
}) {
  return (
    <>
      {props.canCompare && props.onCompare && (
        <button
          type="button"
          aria-label="对比版本"
          title="与同父上一版本对比"
          onClick={props.onCompare}
          className="inline-flex h-[18px] cursor-pointer items-center gap-0.5 rounded px-1 text-[11px] font-medium transition-colors hover:bg-[var(--ph-fill)]"
          style={{ color: "var(--ph-muted)" }}
        >
          <GitCompare className="size-3" />
        </button>
      )}
      {props.canRetry && props.onRetry && (
        <button
          type="button"
          aria-label="重试该提示词"
          title="重试"
          onClick={props.onRetry}
          className="inline-flex size-5 cursor-pointer items-center justify-center rounded transition-colors hover:bg-[var(--ph-fill)]"
          style={{ color: "var(--ph-muted)" }}
        >
          <RotateCcw className="size-3" />
        </button>
      )}
      {props.canPin && props.onTogglePin && (
        <button
          type="button"
          aria-label={props.isPinned ? "取消收藏" : "收藏此提示词"}
          aria-pressed={props.isPinned}
          onClick={props.onTogglePin}
          className="inline-flex size-5 cursor-pointer items-center justify-center rounded transition-colors hover:bg-[var(--ph-fill)]"
          style={{ color: props.isPinned ? "#e8b000" : "var(--ph-faint)" }}
        >
          <Star className="size-3" fill={props.isPinned ? "currentColor" : "none"} />
        </button>
      )}
    </>
  );
}

function PromptRowMeta(props: {
  row: LaidOutTurn;
  formatCost: (amount: number) => string;
  fileIcon?: (name: string) => ReactNode;
  isPinned: boolean;
  canPin: boolean;
  canCompare: boolean;
  canRetry: boolean;
  onTogglePin?: () => void;
  onCompare?: () => void;
  onRetry?: () => void;
}) {
  const { row, formatCost, fileIcon } = props;
  const status = row.turn.status ?? "done";

  return (
    <span data-slot="prompt-history-meta">
      {row.version !== null && (
        <span data-slot="prompt-history-version" title={`版本 ${row.version}`}>
          v{row.version}
        </span>
      )}
      {status === "failed" && <span data-slot="prompt-history-badge">失败</span>}
      {status === "stopped" && <span style={{ color: "var(--ph-faint)" }}>已中止</span>}
      <PromptFilesBadge
        files={row.turn.files ?? []}
        writing={status === "writing"}
        fileIcon={fileIcon}
      />
      <PromptRowActionButtons
        canCompare={props.canCompare}
        canRetry={props.canRetry}
        canPin={props.canPin}
        isPinned={props.isPinned}
        onCompare={props.onCompare}
        onRetry={props.onRetry}
        onTogglePin={props.onTogglePin}
      />
      {typeof row.turn.cost === "number" && (
        <span data-slot="prompt-history-cost">{formatCost(row.turn.cost)}</span>
      )}
    </span>
  );
}

function buildPillAriaLabel(
  row: LaidOutTurn,
  agentName: string,
  canEdit: boolean,
  canOpen: boolean,
): string {
  const parts = [row.turn.prompt || "空提示词"];
  if (row.version !== null) parts.push(`版本 ${row.version}`);
  if (row.turn.status === "writing") parts.push(`${agentName} 正在回复`);
  if (row.turn.files && row.turn.files.length > 0) parts.push(`${row.turn.files.length} 个文件`);
  if (!row.isLive && canOpen) parts.push("已切离的分支，点击打开");
  else if (row.isLive && canEdit) parts.push("点击编辑分支");
  return parts.join("，");
}

function PromptPillButton(props: {
  row: LaidOutTurn;
  agentName: string;
  tabStop: boolean;
  canEdit: boolean;
  canOpen: boolean;
  onClick?: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  bindNode: (node: HTMLButtonElement | null) => void;
}) {
  const { row, agentName, tabStop, canEdit, canOpen, onClick, onKeyDown, bindNode } = props;
  const interactive = row.isLive ? canEdit : canOpen;
  const isWriting = row.turn.status === "writing";
  const tooltip = row.turn.model ? `${row.turn.prompt} · ${row.turn.model}` : row.turn.prompt;

  return (
    <button
      ref={bindNode}
      type="button"
      data-slot="prompt-history-pill"
      tabIndex={tabStop ? 0 : -1}
      aria-disabled={interactive ? undefined : "true"}
      aria-label={buildPillAriaLabel(row, agentName, canEdit, canOpen)}
      title={tooltip}
      onClick={interactive ? onClick : undefined}
      onKeyDown={onKeyDown}
    >
      <span
        data-slot="prompt-history-prompt"
        data-writing={isWriting ? "true" : undefined}
        dir="auto"
      >
        {row.turn.prompt || <em className="font-normal opacity-50">空提示词</em>}
      </span>
      {interactive && (
        <span data-slot="prompt-history-pen">
          {row.isLive ? <EditPencilGlyph /> : <BranchOpenGlyph />}
        </span>
      )}
    </button>
  );
}

interface PromptHistoryRowProps {
  row: LaidOutTurn;
  agentId: string;
  agentName: string;
  tabStop: boolean;
  isEditing: boolean;
  draftText?: string;
  canEdit: boolean;
  canOpen: boolean;
  isPinned: boolean;
  comparable: boolean;
  formatCost: (amount: number) => string;
  fileIcon?: (name: string) => ReactNode;
  onStartEdit: () => void;
  onSubmitEdit: (text: string) => void;
  onCancelEdit: () => void;
  onOpenBranch: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  bindNode: (node: HTMLButtonElement | null) => void;
  onTogglePin?: (turn: PromptTurn) => void;
  onCompare?: (row: LaidOutTurn) => void;
  onRetry?: (turn: PromptTurn) => void;
}

function PromptRowViewBody(props: PromptHistoryRowProps) {
  const { row, agentName, tabStop, canEdit, canOpen, isPinned, comparable, formatCost, fileIcon } =
    props;
  const status = row.turn.status ?? "done";
  const retryable = Boolean(props.onRetry) && (status === "failed" || status === "stopped");
  return (
    <>
      <PromptPillButton
        row={row}
        agentName={agentName}
        tabStop={tabStop}
        canEdit={canEdit}
        canOpen={canOpen}
        onClick={row.isLive ? props.onStartEdit : props.onOpenBranch}
        onKeyDown={props.onKeyDown}
        bindNode={props.bindNode}
      />
      <PromptRowMeta
        row={row}
        formatCost={formatCost}
        fileIcon={fileIcon}
        isPinned={isPinned}
        canPin={Boolean(props.onTogglePin)}
        canCompare={comparable && row.siblingOriginId !== null}
        canRetry={retryable}
        onTogglePin={props.onTogglePin ? () => props.onTogglePin?.(row.turn) : undefined}
        onCompare={props.onCompare ? () => props.onCompare?.(row) : undefined}
        onRetry={props.onRetry ? () => props.onRetry?.(row.turn) : undefined}
      />
    </>
  );
}

function PromptHistoryRow(props: PromptHistoryRowProps) {
  const { row, agentId, isEditing, draftText, onSubmitEdit, onCancelEdit } = props;
  const status = row.turn.status ?? "done";

  return (
    <li
      data-id={row.turn.id}
      data-slot="prompt-history-row"
      data-live={row.isLive ? "true" : undefined}
      data-head={row.isHead ? "true" : undefined}
      data-status={status}
      data-editing={isEditing ? "true" : undefined}
      aria-current={row.isHead ? "step" : undefined}
    >
      <PromptAgentPixelMark agentId={agentId} turnId={row.turn.id} busy={status === "writing"} />
      {isEditing ? (
        <PromptInlineEditor
          initialText={row.turn.prompt}
          draftText={draftText}
          focusOnMount={draftText === undefined}
          onSubmit={onSubmitEdit}
          onCancel={onCancelEdit}
        />
      ) : (
        <PromptRowViewBody {...props} />
      )}
    </li>
  );
}
function extractRootProps(props: PromptHistoryProps) {
  const {
    turns: _t,
    head: _h,
    onEdit: _oe,
    onOpen: _oo,
    draft: _d,
    agent: _a,
    chat: _c,
    fileIcon: _fi,
    formatCost: _fc,
    title: _ti,
    surface: _s,
    searchable: _se,
    filterable: _fl,
    comparable: _co,
    pinnedIds: _pi,
    onTogglePin: _otp,
    onRetry: _or,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function sumTurnsCost(turns: PromptHistoryProps["turns"]): number | null {
  let total = 0;
  let has = false;
  for (const item of turns) {
    if (typeof item.cost === "number" && Number.isFinite(item.cost)) {
      total += item.cost;
      has = true;
    }
  }
  return has ? total : null;
}

function PromptHistoryHeader(props: {
  headingId: string;
  title: string;
  chat?: string;
  turnCount: number;
  versionCount: number;
  totalCost: number | null;
  formatCost: (amount: number) => string;
}) {
  const { headingId, title, chat, turnCount, versionCount, totalCost, formatCost } = props;
  return (
    <header data-slot="prompt-history-head">
      <PromptHistoryHeaderMark />
      <span id={headingId} data-slot="prompt-history-title" dir="auto" title={title}>
        {title}
      </span>
      {chat && (
        <span data-slot="prompt-history-chat" dir="auto" title={chat}>
          {chat}
        </span>
      )}
      <span data-slot="prompt-history-sum" aria-live="polite">
        {turnCount} 条提示
        {versionCount > 1 && (
          <span data-slot="prompt-history-versions"> · {versionCount} 个版本</span>
        )}
        {totalCost !== null && ` · ${formatCost(totalCost)}`}
      </span>
    </header>
  );
}

function usePromptHistoryView(props: PromptHistoryProps) {
  const surface = props.surface ?? "clean";
  const formatCost = props.formatCost ?? formatDefaultPromptCost;
  const [editingId, setEditingId] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [filter, setFilter] = useState<PromptHistoryFilter>("all");
  const [query, setQuery] = useState("");
  const [compareRow, setCompareRow] = useState<LaidOutTurn | null>(null);

  const pinnedSet = new Set(props.pinnedIds ?? []);
  const rowHeight = surface === "classic" ? 32 : 30;
  const fullLayout = buildPromptGraphLayout(props.turns, props.head, rowHeight);
  const visibleTurns = filterPromptTurns(props.turns, props.head, filter, query, pinnedSet);
  const layout = buildPromptGraphLayout(visibleTurns, props.head, rowHeight);
  const turnMap = new Map(props.turns.map((t) => [t.id, t]));
  const compareBase = compareRow?.siblingOriginId
    ? (turnMap.get(compareRow.siblingOriginId) ?? null)
    : null;

  const toggleCompare = (item: LaidOutTurn) =>
    setCompareRow((prev) => (prev?.turn.id === item.turn.id ? null : item));

  return {
    surface,
    formatCost,
    editingId,
    setEditingId,
    focusId,
    setFocusId,
    filter,
    setFilter,
    query,
    setQuery,
    compareRow,
    setCompareRow,
    toggleCompare,
    pinnedSet,
    fullLayout,
    layout,
    compareBase,
  };
}

function PromptHistoryDiffSection(props: {
  enabled: boolean;
  compareRow: LaidOutTurn | null;
  compareBase: PromptHistoryProps["turns"][number] | null;
  formatCost: (amount: number) => string;
  onClose: () => void;
  onOpen?: PromptHistoryProps["onOpen"];
}) {
  if (!props.enabled || !props.compareRow || !props.compareBase) return null;
  const { compareRow, compareBase, formatCost, onClose, onOpen } = props;
  return (
    <PromptDiffPanel
      baseTurn={compareBase}
      targetTurn={compareRow.turn}
      version={compareRow.version}
      formatCost={formatCost}
      onClose={onClose}
      onOpenTarget={onOpen ? () => onOpen(compareRow.branchLeaf) : undefined}
    />
  );
}

function PromptHistoryBody({
  headingId,
  props,
  view,
}: {
  headingId: string;
  props: PromptHistoryProps;
  view: ReturnType<typeof usePromptHistoryView>;
}) {
  const showPinned = Boolean(props.onTogglePin) || (props.pinnedIds?.length ?? 0) > 0;
  return (
    <>
      <PromptHistoryToolbar
        searchable={Boolean(props.searchable)}
        filterable={Boolean(props.filterable)}
        showPinnedFilter={showPinned}
        filter={view.filter}
        query={view.query}
        onFilterChange={view.setFilter}
        onQueryChange={view.setQuery}
      />
      <PromptHistoryList
        headingId={headingId}
        layout={view.layout}
        totalTurnCount={props.turns.length}
        rootProps={props}
        editingId={view.editingId}
        focusId={view.focusId}
        pinnedSet={view.pinnedSet}
        formatCost={view.formatCost}
        setEditingId={view.setEditingId}
        setFocusId={view.setFocusId}
        onCompare={view.toggleCompare}
      />
      <PromptHistoryDiffSection
        enabled={Boolean(props.comparable)}
        compareRow={view.compareRow}
        compareBase={view.compareBase}
        formatCost={view.formatCost}
        onClose={() => view.setCompareRow(null)}
        onOpen={props.onOpen}
      />
    </>
  );
}

export function PromptHistory(props: PromptHistoryProps) {
  const headingId = useId();
  const view = usePromptHistoryView(props);

  return (
    <div
      data-slot="prompt-history"
      data-surface={view.surface}
      className={cn("font-sans [&_*]:box-border", props.className)}
      {...extractRootProps(props)}
    >
      <style>{promptHistoryStyles}</style>
      <PromptHistoryHeader
        headingId={headingId}
        title={props.title ?? "Prompt History"}
        chat={props.chat}
        turnCount={props.turns.length}
        versionCount={view.fullLayout.versionCount}
        totalCost={sumTurnsCost(props.turns)}
        formatCost={view.formatCost}
      />
      <PromptHistoryBody headingId={headingId} props={props} view={view} />
    </div>
  );
}
