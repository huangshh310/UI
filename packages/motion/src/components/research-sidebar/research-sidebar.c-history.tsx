import { Clock } from "lucide-react";
import { motion } from "motion/react";
import type {
  ResearchHistoryGroup,
  ResearchHistoryItem,
  ResearchSidebarLabels,
} from "./research-sidebar.types.js";
import { rsbRowBtnClass } from "./research-sidebar.variants.js";

function ResearchHistoryRow({
  sectionId,
  item,
  active,
  reducedMotion,
  onSelect,
}: {
  sectionId: string;
  item: ResearchHistoryItem;
  active: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
}) {
  const useMotionBg = active && !reducedMotion;
  return (
    <button
      type="button"
      data-bare="true"
      aria-current={active ? "page" : undefined}
      title={item.label}
      onClick={onSelect}
      className={rsbRowBtnClass(active, false, false, useMotionBg)}
    >
      {useMotionBg ? (
        <motion.span
          aria-hidden="true"
          layoutId={`rsb-active-${sectionId}`}
          transition={{ type: "spring", stiffness: 440, damping: 34 }}
          className="pointer-events-none absolute inset-0 rounded-md bg-accent"
        />
      ) : null}
      <span className="relative z-10 min-w-0 flex-1 truncate">{item.label}</span>
      {item.meta ? (
        <span className="relative z-10 shrink-0 text-xs text-muted-foreground tabular-nums">
          {item.meta}
        </span>
      ) : null}
    </button>
  );
}

export interface ResearchHistorySectionProps {
  sectionId: string;
  history?: ResearchHistoryGroup;
  items: readonly ResearchHistoryItem[];
  currentId: string | undefined;
  collapsed: boolean;
  reducedMotion: boolean;
  labels: ResearchSidebarLabels;
  onSelectHistory: (item: ResearchHistoryItem) => void;
}

export function ResearchHistorySection(p: ResearchHistorySectionProps) {
  if (p.collapsed || p.items.length === 0) return null;
  const heading = p.history?.label ?? p.labels.historyRegionLabel;

  return (
    <section
      aria-label={`${heading} ${p.sectionId}`}
      className="flex flex-col gap-1 border-t border-border/70 pt-3.5"
    >
      <div className="flex h-6 items-center justify-between pr-0.5 pl-2">
        <span className="text-xs leading-4 font-medium text-muted-foreground">{heading}</span>
        {p.history?.onShowAll ? (
          <button
            type="button"
            aria-label={p.labels.allResearchLabel}
            title={p.labels.allResearchLabel}
            onClick={p.history.onShowAll}
            className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
          >
            <Clock size={14} strokeWidth={1.6} aria-hidden="true" />
          </button>
        ) : null}
      </div>
      <div className="flex flex-col gap-[1px]">
        {p.items.map((item) => (
          <ResearchHistoryRow
            key={item.id}
            sectionId={p.sectionId}
            item={item}
            active={p.currentId === item.id}
            reducedMotion={p.reducedMotion}
            onSelect={() => p.onSelectHistory(item)}
          />
        ))}
      </div>
    </section>
  );
}
