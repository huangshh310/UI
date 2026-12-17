import { cn } from "@matt-ui/utils";
import { resolvePixelPattern } from "./handoff-relay.model.js";
import type { RelayAgentStatus, RelayAgentTone } from "./handoff-relay.types.js";
import { relayToneStyles } from "./handoff-relay.variants.js";

export function RelayPixelMark({
  agentId,
  tone,
  status,
  size = "md",
}: {
  agentId: string;
  tone: RelayAgentTone;
  status: RelayAgentStatus;
  size?: "md" | "sm";
}) {
  const cells = resolvePixelPattern(agentId);
  const isWaiting = status === "waiting";
  const isWorking = status === "working";
  const fillClass = isWaiting ? "fill-muted-foreground/35" : relayToneStyles[tone].fill;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 14 14"
      className={cn("shrink-0", size === "sm" ? "size-3" : "size-4", fillClass)}
    >
      {cells.map(([row, col]) => (
        <rect
          key={`${row}-${col}`}
          x={1 + col * 4.2}
          y={1 + row * 4.2}
          width={3.2}
          height={3.2}
          rx={0.7}
          data-slot="relay-pixel"
          data-working={isWorking ? "true" : undefined}
          style={isWorking ? { animationDelay: `${(row + col) * 0.14}s` } : undefined}
        />
      ))}
    </svg>
  );
}
