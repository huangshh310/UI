import { cn } from "@matt-ui/utils";
import { motion, useReducedMotion } from "motion/react";
import type { LaneModel, LaneRow } from "./agent-lanes.model.js";
import { LaneTaskButton, type LaneActions } from "./agent-lanes.task.js";
import type { AgentLanesLabels } from "./agent-lanes.types.js";

function LaneIdentity({ row, labels }: { row: LaneRow; labels: AgentLanesLabels }) {
  const { agent, waiting, running } = row;
  return (
    <div className="flex h-12 min-w-0 items-center gap-2 pr-1.5" title={agent.name}>
      <span
        aria-hidden
        className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-card font-medium text-card-foreground shadow-xs ring-1 ring-border [&_svg]:size-3.5"
      >
        {agent.avatar ?? agent.name.slice(0, 1)}
      </span>
      <div data-lane-name="" className="hidden min-w-0 @min-[520px]/lanes:block">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-[13px] font-medium">{agent.name}</span>
          {waiting ? (
            <span className="shrink-0 rounded-sm bg-warning/10 px-1 text-[10px] text-warning">
              {labels.statusWaiting}
            </span>
          ) : (
            !running && (
              <span className="shrink-0 rounded-sm bg-muted px-1 text-[10px] text-muted-foreground">
                {labels.agentIdle}
              </span>
            )
          )}
        </div>
        {agent.model && (
          <div className="mt-0.5 truncate text-[11px] text-muted-foreground">{agent.model}</div>
        )}
      </div>
    </div>
  );
}

function LaneGrid({ span, nowLabel }: { span: number; nowLabel: string }) {
  const unit = span >= 3600000 ? "h" : span >= 60000 ? "m" : "s";
  const step = span / 6 / (unit === "h" ? 3600000 : unit === "m" ? 60000 : 1000);
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 text-[11px] leading-4 tabular-nums text-muted-foreground"
    >
      {[5, 4, 3, 2, 1].map((n) => (
        <div
          key={n}
          className={cn(
            "absolute inset-y-0 flex flex-col items-center",
            n % 2 === 1 && "@max-[350px]/lanes:hidden",
          )}
          style={{ left: `${((6 - n) / 6) * 100}%` }}
        >
          <span className="absolute top-0 whitespace-nowrap">
            −{Number((step * n).toFixed(1))}
            {unit}
          </span>
          <span className="mt-5 h-full border-0 border-l border-dashed border-border" />
        </div>
      ))}
      <span className="absolute top-0 right-0 rounded-sm bg-(--lane-blue)/5 px-1 text-(--lane-blue)">
        {nowLabel}
      </span>
    </div>
  );
}

function LaneHandoffs({ links, height }: { links: LaneModel["links"]; height: number }) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 600 ${height}`}
      preserveAspectRatio="none"
      fill="none"
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
    >
      {links.map(({ source, target }) => {
        const start = source.right * 600;
        const end = target.left * 600;
        const y = source.row * 48 + 24;
        const to = target.row * 48 + 24;
        const offset = Math.min(36, Math.max(10, (end - start) * 0.6));
        return (
          <path
            data-lane-handoff=""
            key={source.task.id}
            d={["M", start, y, "C", start + offset, y, end - offset, to, end, to].join(" ")}
            className={
              target.task.status === "running"
                ? "stroke-(--lane-blue)/60"
                : "stroke-muted-foreground/50"
            }
            strokeWidth={1}
            strokeDasharray="3 3"
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
    </svg>
  );
}

function TaskRow({ row, actions }: { row: LaneRow; actions: LaneActions }) {
  const reduced = useReducedMotion();
  return (
    <ul
      aria-label={row.agent.name}
      className="relative m-0 h-12 list-none border-0 border-b border-solid border-border p-0"
    >
      {row.blocks.map((block) => {
        const { left, right, task } = block;
        const width = (right - left) * 100;
        return (
          <motion.li
            key={task.id}
            className="absolute top-2.5 h-7 min-w-0"
            layout={!reduced}
            initial={false}
            style={{
              left: `min(${left * 100}%, calc(100% - 4px))`,
              width: `max(4px, ${width}%)`,
            }}
            transition={{ duration: reduced ? 0 : 0.32, ease: "linear" }}
          >
            <LaneTaskButton block={block} agent={row.agent.name} actions={actions} />
          </motion.li>
        );
      })}
    </ul>
  );
}

export function LaneTimeline({
  model,
  span,
  actions,
}: {
  model: LaneModel;
  span: number;
  actions: LaneActions;
}) {
  const { rows, links } = model;
  return (
    <div
      data-slot="agent-lanes-timeline"
      className="grid grid-cols-[2rem_minmax(0,1fr)] px-3 pt-1 pb-3 @min-[520px]/lanes:grid-cols-[154px_minmax(0,1fr)] @min-[520px]/lanes:px-4"
    >
      <div className="pt-5">
        {rows.map((row) => (
          <LaneIdentity key={row.agent.id} row={row} labels={actions.labels} />
        ))}
      </div>
      <div className="relative min-w-0 pt-5">
        <LaneGrid span={span} nowLabel={actions.labels.nowTick} />
        <div className="relative">
          {links.length > 0 && <LaneHandoffs links={links} height={rows.length * 48} />}
          {rows.map((row) => (
            <TaskRow key={row.agent.id} row={row} actions={actions} />
          ))}
        </div>
      </div>
    </div>
  );
}
