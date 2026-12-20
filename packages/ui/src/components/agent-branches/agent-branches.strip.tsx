import { cn } from "@matt-ui/utils";
import { memo } from "react";
import type { BranchRun, Fork, Lane } from "./agent-branches.model.js";
import { laneHeight } from "./agent-branches.variants.js";

export const laneMiddle = (row: number) => row * laneHeight + 35;
export const timePercent = (time: number, length: number) => `${(time / length) * 100}%`;

const ForkLines = ({
  fork,
  scale,
  active,
}: {
  fork: Fork;
  scale: number;
  active: string | undefined;
}) => {
  const top = laneMiddle(fork.parent.row);
  const x = fork.start * scale;
  const width = (fork.join - fork.start) * scale;
  const r = Math.min(10, width / 6);
  return (
    <g>
      <path
        className={fork.parent.color}
        d={`M${x} ${top}h${width}`}
        strokeDasharray="3 4"
        strokeOpacity=".55"
      />
      {fork.lanes.map((lane, i) => {
        const left = x + (fork.lanes.length - 1 - i) * Math.min(7, (r * 2) / fork.lanes.length);
        const right = 2 * x + width - left;
        const y = laneMiddle(lane.row);
        const highlight = active === lane.agent.id || active === fork.parent.agent.id;
        const last = Math.max(left + r, Math.min(right - r, lane.end * scale));
        return (
          <g
            key={lane.agent.id}
            className={lane.color}
            strokeWidth={highlight ? 2.2 : 1.35}
            opacity={highlight ? 1 : 0.62}
          >
            <path d={`M${left} ${top}V${y - 8}Q${left} ${y} ${left + r} ${y}H${last}`} />
            <path d={`M${last} ${y}H${right - r}`} strokeDasharray="3 4" />
            <path d={`M${right - r} ${y}Q${right} ${y} ${right} ${y - 8}V${top}`} />
          </g>
        );
      })}
    </g>
  );
};

const LaneTasks = ({
  lane,
  length,
  active,
  failedLabel,
}: {
  lane: Lane;
  length: number;
  active: string | undefined;
  failedLabel: string;
}) => (
  <div
    className={cn("absolute inset-x-0 h-[22px]", lane.color)}
    style={{ top: laneMiddle(lane.row) - 11 }}
  >
    {lane.tasks.map((task) => {
      const label = `${task.label}${task.tool ? ` · ${task.tool}` : ""} · ${task.start}–${task.end}s${task.failed ? ` · ${failedLabel}` : ""}`;
      return (
        <span
          key={task.id}
          title={label}
          className={cn(
            "absolute h-full overflow-hidden rounded-md bg-card",
            task.failed && "text-destructive",
          )}
          style={{
            left: timePercent(task.start, length),
            width: `calc(${timePercent(task.end - task.start, length)} - 2px)`,
            minWidth: 2,
          }}
        >
          <span
            className={cn(
              "flex size-full items-center overflow-hidden rounded-md border border-solid border-current/10 px-1.5",
              active === lane.agent.id ? "bg-current/25" : "bg-current/15",
              task.failed && "border-dashed border-current",
            )}
          >
            <span className="hidden truncate text-[11px] font-medium [color:color-mix(in_oklab,currentColor_35%,var(--ui-foreground,var(--foreground)))] @min-[560px]:block">
              {task.failed && "! "}
              {task.label}
            </span>
          </span>
        </span>
      );
    })}
  </div>
);

const ForkDots = ({ forks, length }: { forks: Fork[]; length: number }) => (
  <>
    {forks.map((fork) => (
      <span
        key={fork.lanes[0]!.agent.id}
        className={cn(
          "absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-solid border-current bg-card",
          fork.parent.color,
        )}
        style={{ left: timePercent(fork.start, length), top: laneMiddle(fork.parent.row) }}
      />
    ))}
  </>
);

export const BranchStrip = memo(function BranchStrip({
  run,
  active,
  failedLabel,
}: {
  run: BranchRun;
  active: string | undefined;
  failedLabel: string;
}) {
  const { length, rows, lanes, forks } = run;
  return (
    <>
      <svg
        className="absolute inset-0 size-full [&_path]:[vector-effect:non-scaling-stroke]"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        viewBox={`0 0 1000 ${rows * laneHeight}`}
        preserveAspectRatio="none"
      >
        {forks.map((fork) => (
          <ForkLines
            key={fork.lanes[0]!.agent.id}
            fork={fork}
            scale={1000 / length}
            active={active}
          />
        ))}
      </svg>
      {lanes.map((lane) => (
        <LaneTasks
          key={lane.agent.id}
          lane={lane}
          length={length}
          active={active}
          failedLabel={failedLabel}
        />
      ))}
      <ForkDots forks={forks} length={length} />
    </>
  );
});
