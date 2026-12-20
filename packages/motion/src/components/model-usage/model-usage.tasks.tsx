"use client";

import { cn } from "@matt-ui/utils";
import { BarChart3, Code2, FlaskConical, Search } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import type {
  EvaluatedCompanyBar,
  EvaluatedTaskShare,
  ModelUsageView,
} from "./model-usage.model.js";
import type { UsageMetric, UsageTaskKindConfig } from "./model-usage.types.js";

export const DEFAULT_TASK_KINDS: Record<string, UsageTaskKindConfig> = {
  search: { label: "检索", color: "var(--ui-destructive)", icon: <Search className="size-3" /> },
  analyze: {
    label: "分析",
    color: "var(--ui-context-tools)",
    icon: <BarChart3 className="size-3" />,
  },
  code: { label: "编码", color: "var(--ui-context-summary)", icon: <Code2 className="size-3" /> },
  test: { label: "测试", color: "var(--ui-trail)", icon: <FlaskConical className="size-3" /> },
};

interface PopoverProps {
  bar: EvaluatedCompanyBar;
  metric: UsageMetric;
  alignRight: boolean;
  view: ModelUsageView;
}

export const UsagePopoverCard = ({ bar, metric, alignRight, view }: PopoverProps) => (
  <motion.div
    data-slot="model-usage-popover"
    initial={view.reducedMotion ? false : { opacity: 0, y: 4, scale: 0.97 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={view.reducedMotion ? undefined : { opacity: 0, y: 4, scale: 0.97 }}
    transition={view.reducedMotion ? { duration: 0 } : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
    className={cn(
      "pointer-events-none absolute top-2 z-20 w-52 rounded-xl border border-border/80 bg-popover p-2.5 text-xs text-popover-foreground shadow-lg",
      alignRight ? "left-12" : "right-2",
    )}
  >
    <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-foreground">
      {bar.company.logo}
      <span>{bar.company.name}</span>
    </div>
    <ul className="m-0 grid list-none gap-1 p-0">
      {bar.segments.map((seg) => (
        <li key={seg.model.id} className="flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-1.5">
            <span
              aria-hidden="true"
              style={{ backgroundColor: seg.shadeColor }}
              className="size-2 shrink-0 rounded-full"
            />
            <span className="truncate text-foreground">{seg.model.name}</span>
          </span>
          <span className="shrink-0 tabular-nums">
            <span className="me-1 text-muted-foreground">{seg.sharePct}%</span>
            <strong className="font-semibold text-foreground">
              {view.format(seg.value, metric)}
            </strong>
          </span>
        </li>
      ))}
    </ul>
    <div className="mt-1.5 flex items-center justify-between border-t border-border/70 pt-1.5 font-semibold">
      <span className="text-muted-foreground">{view.labels.total}</span>
      <span>{view.format(bar.total, metric)}</span>
    </div>
  </motion.div>
);

const UsageTaskRow = ({
  task,
  cfg,
  reducedMotion,
}: {
  task: EvaluatedTaskShare;
  cfg: UsageTaskKindConfig;
  reducedMotion: boolean;
}) => (
  <div data-slot="model-usage-task" className="flex items-center justify-between gap-2 text-xs">
    <span className="flex min-w-0 items-center gap-2">
      <span
        aria-hidden="true"
        style={{
          color: cfg.color,
          backgroundColor: `color-mix(in srgb, ${cfg.color} 14%, transparent)`,
        }}
        className="inline-flex size-5 shrink-0 items-center justify-center rounded-md"
      >
        {cfg.icon}
      </span>
      <span className="truncate text-foreground">{cfg.label}</span>
    </span>
    <span className="flex shrink-0 items-center gap-2">
      <span className="relative h-1.5 w-12 overflow-hidden rounded-full bg-muted">
        <motion.span
          initial={false}
          animate={{ width: `${task.pct}%` }}
          transition={
            reducedMotion ? { duration: 0 } : { duration: 0.42, ease: [0.22, 1, 0.36, 1] }
          }
          style={{ backgroundColor: cfg.color }}
          className="absolute inset-y-0 left-0 rounded-full"
        />
      </span>
      <span className="w-8 text-right font-medium text-foreground tabular-nums">{task.pct}%</span>
    </span>
  </div>
);

export const UsageTasksGrid = ({
  tasks,
  kinds,
  activeCompanyName,
  activeCompanyLogo,
  view,
}: {
  tasks: readonly EvaluatedTaskShare[];
  kinds: Record<string, UsageTaskKindConfig>;
  activeCompanyName: string | null;
  activeCompanyLogo?: ReactNode;
  view: ModelUsageView;
}) => {
  const visible = tasks.filter((t) => t.pct > 0);
  if (visible.length === 0) return null;
  return (
    <div data-slot="model-usage-tasks" className="border-t border-border/70 pt-3">
      <p className="mb-2.5 flex items-center gap-1.5 text-xs text-muted-foreground">
        <span>{view.labels.taskDistribution}</span>
        {activeCompanyName && (
          <span className="inline-flex items-center gap-1 font-medium text-foreground">
            {activeCompanyLogo}
            <span>{activeCompanyName}</span>
          </span>
        )}
      </p>
      <div className="grid grid-cols-1 gap-x-6 gap-y-2 @min-[22rem]/mu:grid-cols-2">
        {visible.map((task) => (
          <UsageTaskRow
            key={task.kind}
            task={task}
            cfg={kinds[task.kind] ?? { label: task.kind, color: "var(--ui-trail)" }}
            reducedMotion={view.reducedMotion}
          />
        ))}
      </div>
    </div>
  );
};
