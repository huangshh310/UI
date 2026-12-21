"use client";

import { AskFilter, type AskFilterHandle, type AskFilterItem } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import {
  ASK_FILTER_SUGGESTIONS,
  countRequestMatches,
  DEMO_REQUEST_LOGS,
  DEMO_TOTAL_REQUESTS,
  type DemoRequestLog,
  filterRequestLogs,
  formatDurationLabel,
  formatRequestReadback,
  INITIAL_ASK_CLAUSES,
  INITIAL_ASK_QUERY,
  parseRequestQueryAsync,
} from "./ask-filter-data";
import { useAskFilterDemoLoop } from "./use-ask-filter-demo";

const getInitialResolvedFilters = (): AskFilterItem[] =>
  INITIAL_ASK_CLAUSES.flatMap((clause) => {
    if (clause.selectedIndex === undefined) return [];
    const reading = clause.readings[clause.selectedIndex];
    return reading ? [reading.filter] : [];
  });

const RequestLogRow = ({ row, index }: { row: DemoRequestLog; index: number }) => {
  const isSlow = row.durationMs >= 1000;
  const isError = row.status >= 500;
  const barWidth = Math.min(100, Math.max(12, Math.round((row.durationMs / 1700) * 100)));

  return (
    <tr
      className="matt-af-chip text-foreground transition-colors duration-(--ui-duration-fast)"
      style={{ animationDelay: `${index * 30}ms` }}
    >
      <td className="py-2.5 pr-3 tabular-nums text-muted-foreground">{row.time}</td>
      <td className="py-2.5 pr-3">
        <span className="mr-2 text-[10.5px] font-medium text-muted-foreground">{row.method}</span>
        <span className="font-sans text-[13px] text-foreground">{row.path}</span>
      </td>
      <td className="py-2.5 pr-3 font-sans text-[12.5px] text-muted-foreground">{row.browser}</td>
      <td className="py-2.5 pr-3" aria-label={formatDurationLabel(row.durationMs)}>
        <span className="inline-flex items-center gap-2.5 tabular-nums">
          <span
            aria-hidden="true"
            className="inline-flex h-2.5 w-16 overflow-hidden rounded-[2px] bg-muted"
          >
            <span
              className={
                isSlow
                  ? "h-full bg-warning/75 transition-[width] duration-(--ui-duration-normal)"
                  : "h-full bg-muted-foreground/40 transition-[width] duration-(--ui-duration-normal)"
              }
              style={{ width: `${barWidth}%` }}
            />
          </span>
          <span className={isSlow ? "font-medium text-warning" : "text-muted-foreground"}>
            {formatDurationLabel(row.durationMs)}
          </span>
        </span>
      </td>
      <td
        className={
          isError
            ? "py-2.5 text-right font-medium tabular-nums text-destructive"
            : "py-2.5 text-right tabular-nums text-muted-foreground"
        }
      >
        {row.status}
      </td>
    </tr>
  );
};

const RequestLogTable = ({ rows }: { rows: DemoRequestLog[] }) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    aria-label="筛选结果请求日志表格"
    className="w-full min-w-0 overflow-x-auto rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
  >
    <div className="[mask-image:linear-gradient(rgb(0_0_0)_65%,transparent)]">
      <table className="w-full min-w-[560px] border-collapse text-left font-mono text-xs">
        <thead>
          <tr className="border-b border-border/70 text-[10.5px] tracking-[0.06em] uppercase text-muted-foreground">
            <th className="py-2 pr-3 font-medium">TIME</th>
            <th className="py-2 pr-3 font-medium">REQUEST</th>
            <th className="py-2 pr-3 font-medium">BROWSER</th>
            <th className="py-2 pr-3 font-medium">DURATION</th>
            <th className="py-2 text-right font-medium">STATUS</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {rows.slice(0, 6).map((row, index) => (
            <RequestLogRow key={row.id} row={row} index={index} />
          ))}
        </tbody>
      </table>
    </div>
    {rows.length === 0 && (
      <p className="py-6 text-center font-sans text-xs text-muted-foreground">
        当前条件未匹配到请求记录，可切换释义或清空筛选查看全部日志。
      </p>
    )}
  </div>
);

export default function AskFilterDemo() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<AskFilterHandle | null>(null);
  const [activeFilters, setActiveFilters] = useState<AskFilterItem[]>(getInitialResolvedFilters);
  const { replay, stopAutoPlay } = useAskFilterDemoLoop(containerRef, handleRef);

  const visibleLogs = useMemo(
    () => filterRequestLogs(DEMO_REQUEST_LOGS, activeFilters),
    [activeFilters],
  );

  return (
    <div ref={containerRef} className="flex w-full min-w-0 max-w-3xl flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          自动循环演示自然语言输入、解析骨架、曲线连线绘制、歧义消解与释义弹层切换；任意点击或输入即刻接管交互。
        </span>
        <button
          type="button"
          onClick={replay}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border/80 bg-card px-2.5 py-1 font-sans text-xs font-medium text-foreground transition-colors hover:bg-accent active:scale-[0.98] outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          重播动画
        </button>
      </div>

      <AskFilter
        handleRef={handleRef}
        label="REQUESTS · CHECKOUT-API"
        total={DEMO_TOTAL_REQUESTS}
        unit="条请求"
        suggestions={ASK_FILTER_SUGGESTIONS}
        defaultQuery={INITIAL_ASK_QUERY}
        defaultClauses={INITIAL_ASK_CLAUSES}
        read={parseRequestQueryAsync}
        count={countRequestMatches}
        readback={formatRequestReadback}
        onPointerDown={stopAutoPlay}
        onKeyDown={stopAutoPlay}
        onFilters={setActiveFilters}
      >
        <RequestLogTable rows={visibleLogs} />
      </AskFilter>
    </div>
  );
}
