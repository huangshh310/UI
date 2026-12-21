"use client";

import { TICK_COUNT, type ComputedDiffModel } from "./hunk-diff.model.js";
import type { HunkDiffLabels, HunkDiffView } from "./hunk-diff.types.js";
import { hdHeader, hdViewBtn, hdViewGroup } from "./hunk-diff.variants.js";

const EXT_COLOR: Record<string, string> = {
  TS: "var(--ui-trail-strong)",
  TSX: "var(--ui-trail-strong)",
  JS: "var(--ui-warning)",
  JSX: "var(--ui-warning)",
  PY: "var(--ui-success)",
  JSON: "var(--ui-info)",
  CSS: "var(--ui-info)",
  MD: "var(--ui-muted-foreground)",
};

function FileGlyph({ ext }: { ext: string }) {
  const color = Object.hasOwn(EXT_COLOR, ext) ? EXT_COLOR[ext]! : "var(--ui-muted-foreground)";
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex h-8 w-7 shrink-0 flex-col justify-end overflow-hidden rounded-[6px] border border-border bg-card pb-1 shadow-2xs dark:border-white/12"
    >
      <span
        className="absolute top-0 right-0 size-2 border-b border-l border-border/80 bg-muted/80 dark:border-white/12"
        style={{ borderBottomLeftRadius: 2 }}
      />
      <span
        className="mx-0.5 truncate text-center font-mono text-[7.5px] font-bold leading-none"
        style={{ color }}
      >
        {ext.slice(0, 3)}
      </span>
    </span>
  );
}

function ChangeTicksBar({ greenTicks, redTicks }: { greenTicks: number; redTicks: number }) {
  return (
    <span
      aria-hidden="true"
      className="hidden items-center gap-[2px] @min-[28rem]/hdiff:inline-flex"
    >
      {Array.from({ length: TICK_COUNT }, (_, idx) => {
        const tone =
          idx < greenTicks
            ? "bg-success"
            : idx < greenTicks + redTicks
              ? "bg-destructive"
              : "bg-foreground/15 dark:bg-white/15";
        return <span key={idx} className={`h-2.5 w-[2px] rounded-full ${tone}`} />;
      })}
    </span>
  );
}

function ViewModeTabs({
  view,
  labels,
  onViewChange,
}: {
  view: HunkDiffView;
  labels: HunkDiffLabels;
  onViewChange: (next: HunkDiffView) => void;
}) {
  return (
    <div role="tablist" aria-label={labels.viewSwitcher} className={hdViewGroup}>
      <button
        type="button"
        role="tab"
        aria-selected={view === "unified"}
        onClick={() => onViewChange("unified")}
        className={hdViewBtn}
      >
        {labels.unified}
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={view === "split"}
        onClick={() => onViewChange("split")}
        className={hdViewBtn}
      >
        {labels.split}
      </button>
    </div>
  );
}

/** 顶部文件头：文件图标、标题、路径、动态增删计数、22 格比例条与 Unified/Split 切换 */
export function HunkDiffHeader({
  title,
  model,
  view,
  labels,
  onViewChange,
}: {
  title: string;
  model: ComputedDiffModel;
  view: HunkDiffView;
  labels: HunkDiffLabels;
  onViewChange: (next: HunkDiffView) => void;
}) {
  return (
    <header className={hdHeader}>
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <FileGlyph ext={model.fileExt} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[13.5px] font-semibold tracking-[-0.01em] text-foreground">
            {title}
          </h3>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11.5px]">
            <span className="truncate">
              {model.dirPath && <span className="text-muted-foreground">{model.dirPath}</span>}
              <span className="text-foreground">{model.fileName}</span>
            </span>
            <span className="text-success">+{model.totalAdds}</span>
            <span className="text-destructive">−{model.totalDels}</span>
            <ChangeTicksBar greenTicks={model.greenTicks} redTicks={model.redTicks} />
          </div>
        </div>
      </div>
      <ViewModeTabs view={view} labels={labels} onViewChange={onViewChange} />
    </header>
  );
}
