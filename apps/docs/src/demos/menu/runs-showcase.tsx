"use client";

import { Menu, type MenuItemNode, type MenuSurface } from "@matt-ui/ui";
import { Bell, ChevronDown, MoreHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import {
  buildRunRowItems,
  FOLDER_LABELS,
  INITIAL_RUNS,
  SORT_LABELS,
  sortRuns,
  type RunRecord,
  type RunRowHandlers,
} from "./runs-data";

const DOT_CLASS: Record<RunRecord["tone"], string> = {
  success: "bg-success",
  primary: "bg-primary",
  muted: "bg-muted-foreground",
};

const RunRow = ({
  run,
  surface,
  handlers,
}: {
  run: RunRecord;
  surface: MenuSurface;
  handlers: RunRowHandlers;
}) => (
  <div className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-muted/40">
    <div className="flex min-w-0 items-center gap-3">
      <span className={`size-2 shrink-0 rounded-full ${DOT_CLASS[run.tone]}`} aria-hidden="true" />
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-sm font-medium text-foreground">{run.name}</span>
          {run.notify && (
            <Bell className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
          )}
        </div>
        <p className="truncate text-xs text-muted-foreground tabular-nums">
          {FOLDER_LABELS[run.folder]} · {run.ageLabel} · {run.durationLabel}
        </p>
      </div>
    </div>
    <Menu
      surface={surface}
      align="end"
      sideOffset={6}
      items={buildRunRowItems(run, handlers)}
      trigger={
        <button
          type="button"
          aria-label={`操作 ${run.name}`}
          className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <MoreHorizontal className="size-4" aria-hidden="true" />
        </button>
      }
    />
  </div>
);

const useRunsState = () => {
  const [runs, setRuns] = useState<RunRecord[]>(INITIAL_RUNS);
  const [sortBy, setSortBy] = useState("newest");
  const [status, setStatus] = useState("点击右上角排序或单行 ⋯ 展开下拉菜单");

  const handlers: RunRowHandlers = {
    onAction: setStatus,
    onDuplicate: (run) => {
      const copy: RunRecord = {
        ...run,
        id: `${run.id}-${Date.now()}`,
        name: `${run.name}（副本）`,
      };
      setRuns((prev) => [copy, ...prev]);
      setStatus(`已复制「${run.name}」`);
    },
    onMove: (runId, folder) => {
      setRuns((prev) => prev.map((r) => (r.id === runId ? { ...r, folder } : r)));
      setStatus(`已移动到「${FOLDER_LABELS[folder]}」`);
    },
    onToggleNotify: (runId, next) => {
      setRuns((prev) => prev.map((r) => (r.id === runId ? { ...r, notify: next } : r)));
      setStatus(next ? "已开启完成通知" : "已关闭完成通知");
    },
    onDelete: (runId) => {
      const target = runs.find((r) => r.id === runId);
      setRuns((prev) => prev.filter((r) => r.id !== runId));
      setStatus(target ? `已删除「${target.name}」` : "已删除运行记录");
    },
  };

  return { runs, sortBy, status, setRuns, setSortBy, setStatus, handlers };
};

const RunsHeader = ({
  surface,
  sortBy,
  onSort,
}: {
  surface: MenuSurface;
  sortBy: string;
  onSort: (val: string) => void;
}) => {
  const sortItems: MenuItemNode[] = [
    {
      type: "radio-group",
      id: `sort-${surface}`,
      value: sortBy,
      closeOnClick: true,
      onValueChange: onSort,
      items: Object.entries(SORT_LABELS).map(([key, label]) => ({
        id: key,
        label,
        radioValue: key,
      })),
    },
  ];
  return (
    <div className="flex items-center justify-between gap-2 border-b border-border/70 px-4 py-2.5">
      <span className="text-[11px] font-semibold tracking-[0.06em] uppercase text-muted-foreground">
        运行记录
      </span>
      <Menu
        surface={surface}
        align="end"
        title="排序方式"
        items={sortItems}
        trigger={
          <button
            type="button"
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-border/80 bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <span>排序：{SORT_LABELS[sortBy]}</span>
            <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
          </button>
        }
      />
    </div>
  );
};

export function RunsDropdownShowcase({ surface }: { surface: MenuSurface }) {
  const { runs, sortBy, status, setRuns, setSortBy, setStatus, handlers } = useRunsState();
  const sortedRuns = useMemo(() => sortRuns(runs, sortBy), [runs, sortBy]);

  return (
    <div
      data-demo-surface={surface}
      className="mx-auto w-full max-w-[420px] overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
    >
      <RunsHeader
        surface={surface}
        sortBy={sortBy}
        onSort={(val) => {
          setSortBy(val);
          setStatus(`已切换排序为「${SORT_LABELS[val]}」`);
        }}
      />
      <div className="divide-y divide-border/60">
        {sortedRuns.map((run) => (
          <RunRow key={run.id} run={run} surface={surface} handlers={handlers} />
        ))}
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-border/70 bg-muted/30 px-4 py-2 text-xs text-muted-foreground">
        <span className="min-w-0 truncate">{status}</span>
        {runs.length !== INITIAL_RUNS.length && (
          <button
            type="button"
            onClick={() => {
              setRuns(INITIAL_RUNS);
              setStatus("已重置运行列表");
            }}
            className="shrink-0 cursor-pointer font-medium text-foreground underline-offset-2 hover:underline"
          >
            重置
          </button>
        )}
      </div>
    </div>
  );
}
