import { cn } from "@matt-ui/utils";
import { Cpu } from "lucide-react";
import { resolveSwimPixels, type ResolvedSwimLane } from "./handoff-swimlanes.model.js";
import { swimToneStyles } from "./handoff-swimlanes.variants.js";

function ToolLaneIcon({ laneInfo, sizeCls }: { laneInfo: ResolvedSwimLane; sizeCls: string }) {
  if (!laneInfo.lane.logo) {
    return <Cpu aria-hidden="true" className={cn("shrink-0 text-muted-foreground", sizeCls)} />;
  }
  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex shrink-0 items-center justify-center text-foreground", sizeCls)}
    >
      {laneInfo.lane.logo}
    </span>
  );
}

export function SwimLaneMark({
  laneInfo,
  active = false,
  size = "md",
}: {
  laneInfo: ResolvedSwimLane;
  active?: boolean;
  size?: "md" | "sm";
}) {
  const sizeCls = size === "sm" ? "size-3.5" : "size-4";
  if (laneInfo.kind === "tool") {
    return <ToolLaneIcon laneInfo={laneInfo} sizeCls={sizeCls} />;
  }

  const cells = resolveSwimPixels(laneInfo.lane.id, laneInfo.kind);
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 14 14"
      className={cn("shrink-0", sizeCls, swimToneStyles[laneInfo.tone].fill)}
    >
      {cells.map(([row, col]) => (
        <rect
          key={`${row}-${col}`}
          x={1 + col * 4.2}
          y={1 + row * 4.2}
          width={3}
          height={3}
          rx={0.65}
          data-slot="swim-pixel"
          data-active={active ? "true" : undefined}
          style={active ? { animationDelay: `${(row + col) * 0.14}s` } : undefined}
        />
      ))}
    </svg>
  );
}
