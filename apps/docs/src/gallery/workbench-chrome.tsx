"use client";

import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";
import { SIDEBAR_FOCUS_RING } from "@/detail/sidebar-primitives";
import type { WorkbenchEntry } from "@/registry/registry.types";

export interface IndexedWorkbenchEntry {
  entry: WorkbenchEntry;
  groupId: string;
  groupLabel: string;
  index: number;
}

interface WorkbenchStageHeaderProps {
  title: string;
  description: string;
  currentIndex: number;
  totalCount: number;
  previous: WorkbenchEntry | undefined;
  next: WorkbenchEntry | undefined;
  onSelect: (slug: string) => void;
}

const STEP_BUTTON_CLASSES = `inline-flex size-8 cursor-pointer items-center justify-center rounded-full bg-(--site-surface) text-foreground shadow-2xs transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 ${SIDEBAR_FOCUS_RING}`;

export const WorkbenchStageHeader = (p: WorkbenchStageHeaderProps) => (
  <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
    <div className="min-w-0">
      <h1 className="m-0 text-2xl leading-tight font-semibold tracking-[-0.03em] md:text-[30px]">
        {p.title}
      </h1>
      <p className="m-0 mt-1.5 max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
        {p.description}
      </p>
    </div>
    <div className="flex shrink-0 items-center gap-1.5">
      <span className="px-2 font-mono text-xs font-medium tabular-nums text-muted-foreground">
        {p.currentIndex + 1} / {p.totalCount}
      </span>
      <button
        type="button"
        disabled={!p.previous}
        aria-label="切换到上一个"
        onClick={() => p.previous && p.onSelect(p.previous.slug)}
        className={STEP_BUTTON_CLASSES}
      >
        <ArrowLeftIcon weight="bold" aria-hidden="true" className="size-3.5" />
      </button>
      <button
        type="button"
        disabled={!p.next}
        aria-label="切换到下一个"
        onClick={() => p.next && p.onSelect(p.next.slug)}
        className={STEP_BUTTON_CLASSES}
      >
        <ArrowRightIcon weight="bold" aria-hidden="true" className="size-3.5" />
      </button>
    </div>
  </header>
);

const PAGER_CARD_CLASSES = `group flex cursor-pointer items-center gap-3 rounded-2xl bg-(--site-surface) px-4 py-3.5 text-left shadow-xs transition-shadow duration-(--ui-duration-fast) hover:shadow-md ${SIDEBAR_FOCUS_RING}`;

const PagerButton = ({
  direction,
  target,
  onSelect,
}: {
  direction: "prev" | "next";
  target: IndexedWorkbenchEntry;
  onSelect: (slug: string) => void;
}) => {
  const isNext = direction === "next";
  return (
    <button
      type="button"
      onClick={() => onSelect(target.entry.slug)}
      className={
        isNext ? `${PAGER_CARD_CLASSES} justify-end text-right sm:col-start-2` : PAGER_CARD_CLASSES
      }
    >
      {!isNext && (
        <ArrowLeftIcon
          weight="bold"
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast) group-hover:-translate-x-0.5 group-hover:text-foreground"
        />
      )}
      <span className={`flex min-w-0 flex-col ${isNext ? "items-end" : ""}`}>
        <span className="text-[11px] font-medium text-muted-foreground">
          {isNext ? "下一项" : "上一项"} · {target.groupLabel}
        </span>
        <span className="truncate text-sm font-medium text-foreground">{target.entry.name}</span>
      </span>
      {isNext && (
        <ArrowRightIcon
          weight="bold"
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast) group-hover:translate-x-0.5 group-hover:text-foreground"
        />
      )}
    </button>
  );
};

export const WorkbenchPager = ({
  previous,
  next,
  onSelect,
}: {
  previous: IndexedWorkbenchEntry | undefined;
  next: IndexedWorkbenchEntry | undefined;
  onSelect: (slug: string) => void;
}) => {
  if (!previous && !next) return null;
  return (
    <div className="mt-6 grid gap-3 sm:grid-cols-2">
      {previous && <PagerButton direction="prev" target={previous} onSelect={onSelect} />}
      {next && <PagerButton direction="next" target={next} onSelect={onSelect} />}
    </div>
  );
};
