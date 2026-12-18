"use client";

import { GitCompare, Search, X } from "lucide-react";
import { computePromptDiff } from "./prompt-history.graph.js";
import type { PromptHistoryFilter, PromptTurn } from "./prompt-history.types.js";

const FILTER_OPTIONS: readonly { id: PromptHistoryFilter; label: string }[] = [
  { id: "all", label: "全部" },
  { id: "active", label: "当前分支" },
  { id: "files", label: "含变更文件" },
  { id: "pinned", label: "已收藏" },
];

export function PromptHistoryToolbar(props: {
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

export function PromptDiffPanel(props: {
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
