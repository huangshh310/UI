"use client";

/**
 * ConflictRadar 的头像瓦片与图例（Changed / Conflict / Kept）。
 */
import { cn } from "@matt-ui/utils";
import type { ConflictRadarLabels, RadarAgent, RadarAgentStatus } from "./conflict-radar.types.js";
import { radarBarVariants } from "./conflict-radar.variants.js";

export const RadarAvatar = ({ agent, className }: { agent: RadarAgent; className?: string }) => (
  <span
    aria-hidden="true"
    className={cn(
      "grid size-[18px] shrink-0 place-items-center overflow-hidden rounded-[5px] bg-card text-[9px] font-medium text-muted-foreground shadow-xs ring-1 ring-border/60",
      className,
    )}
  >
    {agent.logo ?? agent.name.slice(0, 1)}
  </span>
);

export const RadarLegend = ({
  place,
  labels,
}: {
  place: "head" | "foot";
  labels: ConflictRadarLabels;
}) => {
  const legend = [
    { role: "edit", label: labels.legendChanged },
    { role: "conflict", label: labels.legendConflict },
    { role: "kept", label: labels.legendKept },
  ] as const;

  return (
    <span
      aria-hidden="true"
      data-slot="conflict-radar-legend"
      className={cn(
        "items-center gap-3 text-[11px] leading-4 text-muted-foreground",
        place === "head" ? "flex @max-[440px]:hidden" : "hidden px-4 py-2.5 @max-[440px]:flex",
      )}
    >
      {legend.map((item) => (
        <span key={item.role} className="inline-flex items-center gap-1.5">
          <span className={cn(radarBarVariants({ role: item.role }), "h-1.5 w-3 rounded-[3px]")} />
          {item.label}
        </span>
      ))}
    </span>
  );
};

/** 表头悬停 KPI 卡：状态、模型与分支、Files / Conflicts / Kept 计数 */
export const AgentKpi = ({
  agent,
  counts,
  status,
  labels,
}: {
  agent: RadarAgent;
  counts: { files: number; conflicts: number; kept: number };
  status: RadarAgentStatus;
  labels: ConflictRadarLabels;
}) => {
  const stats = [
    { key: "files", value: counts.files, label: labels.statFile(counts.files) },
    { key: "conflicts", value: counts.conflicts, label: labels.statConflict(counts.conflicts) },
    { key: "kept", value: counts.kept, label: labels.statKept },
  ];
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-full left-1/2 z-30 mt-1 grid w-[232px] -translate-x-1/2 gap-0.5 rounded-[10px] bg-popover p-3 pt-2.5 opacity-0 shadow-md ring-1 ring-border/60 transition-opacity duration-(--ui-duration-fast) group-hover:opacity-100 motion-reduce:transition-none"
    >
      <span className="flex items-center gap-1.5">
        <RadarAvatar agent={agent} />
        <b className="min-w-0 flex-1 truncate text-left text-[13px] font-semibold text-popover-foreground">
          {agent.name}
        </b>
        <span className="text-[11px] text-muted-foreground">
          {status === "running" ? labels.agentRunning : labels.agentDone}
        </span>
      </span>
      {(agent.model || agent.branch) && (
        <span className="truncate text-left text-xs text-muted-foreground">
          {[agent.model, agent.branch].filter(Boolean).join(" · ")}
        </span>
      )}
      <KpiStats stats={stats} />
    </span>
  );
};

const KpiStats = ({ stats }: { stats: { key: string; value: number; label: string }[] }) => (
  <span className="mt-1 flex items-center gap-4">
    {stats.map((s) => (
      <span key={s.key} className={cn("flex items-baseline gap-1", s.value === 0 && "opacity-45")}>
        <b className="text-[13px] font-semibold text-popover-foreground tabular-nums">{s.value}</b>
        <span className="text-[11px] text-muted-foreground">{s.label}</span>
      </span>
    ))}
  </span>
);
