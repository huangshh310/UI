"use client";

import { cn } from "@matt-ui/utils";
import { ArrowRight, Zap } from "lucide-react";
import { useMemo, useState } from "react";
import { ActivityStatsCol, DotMatrix } from "./tool-activity.parts.js";
import type { ActivityDay, ActivityTool, ToolActivityProps } from "./tool-activity.types.js";
import { taActionBtn, taBody, taFrame, taHeader, taRoot } from "./tool-activity.variants.js";

function summarizeActivity(tools: readonly ActivityTool[], days: readonly ActivityDay[]) {
  const toolMax = new Map<string, number>();
  let total = 0;
  let today = 0;
  days.forEach((day, dIdx) => {
    for (const tool of tools) {
      const c = Math.max(0, day.counts[tool.id] ?? 0);
      total += c;
      if (dIdx === days.length - 1) today += c;
      toolMax.set(tool.id, Math.max(toolMax.get(tool.id) ?? 0, c));
    }
  });
  return { total, today, toolMax };
}

function formatPickedCell(
  tools: readonly ActivityTool[],
  days: readonly ActivityDay[],
  pos: { r: number; c: number } | null,
  unit: string,
): string | null {
  if (!pos) return null;
  const tool = tools[pos.r];
  const day = days[pos.c];
  if (!tool || !day) return null;
  return `${tool.name} · ${day.label} · ${day.counts[tool.id] ?? 0} ${unit}`;
}

function stripActivityProps(raw: ToolActivityProps) {
  const {
    tools: _t,
    days: _d,
    unit: _u,
    title: _ti,
    icon: _i,
    actionLabel: _al,
    onAction: _oa,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function ActivityHeader({
  title,
  icon,
  actionLabel,
  onAction,
}: {
  title?: string;
  icon?: ToolActivityProps["icon"];
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className={taHeader}>
      <div className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-conflict/15 text-warning"
        >
          {icon ?? <Zap size={13} />}
        </span>
        <span className="truncate text-[13.5px] font-semibold text-card-foreground">
          {title ?? "工具活跃度"}
        </span>
      </div>
      {onAction && (
        <button type="button" onClick={onAction} className={taActionBtn}>
          <span>{actionLabel ?? "查看"}</span>
          <ArrowRight size={12} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function ToolActivity(raw: ToolActivityProps) {
  const [selected, setSelected] = useState<{ r: number; c: number } | null>(null);
  const unit = raw.unit ?? "次调用";
  const stats = useMemo(() => summarizeActivity(raw.tools, raw.days), [raw.tools, raw.days]);
  const pickedText = formatPickedCell(raw.tools, raw.days, selected, unit);

  return (
    <div
      {...stripActivityProps(raw)}
      data-slot="tool-activity"
      data-surface={raw.surface ?? "clean"}
      className={cn(taRoot, raw.className)}
    >
      <div className={taFrame}>
        <ActivityHeader
          actionLabel={raw.actionLabel}
          icon={raw.icon}
          onAction={raw.onAction}
          title={raw.title}
        />
        <div className={taBody}>
          <ActivityStatsCol
            dayCount={raw.days.length}
            pickedText={pickedText}
            today={stats.today}
            toolCount={raw.tools.length}
            total={stats.total}
            unit={unit}
          />
          <DotMatrix
            days={raw.days}
            onSelect={setSelected}
            selected={selected}
            toolMax={stats.toolMax}
            tools={raw.tools}
            unit={unit}
          />
        </div>
      </div>
    </div>
  );
}
