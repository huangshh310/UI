import { Check, X } from "lucide-react";
import { cn } from "@matt-ui/utils";
import { DEFAULT_AGENT_LOOP_LABELS, loopStatusText } from "./agent-loop.model.js";
import { loopStates } from "./agent-loop.variants.js";
import type { AgentLoopLabels, LoopStatus, LoopTool } from "./agent-loop.types.js";

const agentPalette = [
  "var(--ui-palette-purple)",
  "var(--ui-palette-teal)",
  "var(--ui-palette-amber)",
  "var(--ui-palette-blue)",
  "var(--ui-palette-pink)",
];

function hash(id: string): number {
  let seed = 5381;
  for (let i = 0; i < id.length; i++) seed = (seed * 33) ^ id.charCodeAt(i);
  return seed >>> 0;
}

export function PixelMark(props: {
  id: string;
  color?: string;
  index?: number;
  working?: boolean;
}) {
  const seed = hash(props.id);
  const color = props.color ?? agentPalette[(props.index ?? 0) % agentPalette.length]!;
  return (
    <svg
      aria-hidden="true"
      width="13"
      height="13"
      viewBox="0 0 15 15"
      className="shrink-0 fill-current"
      style={{ color }}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          key={i}
          x={(i % 3) * 5 + 1}
          y={Math.floor(i / 3) * 5 + 1}
          width="3.4"
          height="3.4"
          rx="0.7"
          opacity={(seed >> i) & 1 ? 1 : 0.22}
          className={cn(
            props.working && i === seed % 9 && "animate-pulse motion-reduce:animate-none",
          )}
        />
      ))}
    </svg>
  );
}

export function StepStatusIcon({ status }: { status: LoopStatus }) {
  if (status === "running") return null;
  if (status === "done") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-muted-foreground/75 text-card"
      >
        <Check size={10} strokeWidth={2.75} />
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-destructive text-destructive-foreground"
      >
        <X size={10} strokeWidth={2.75} />
      </span>
    );
  }
  return (
    <svg
      aria-hidden="true"
      width="15"
      height="15"
      viewBox="0 0 16 16"
      className="shrink-0 text-muted-foreground/45"
    >
      <circle
        cx="8"
        cy="8"
        r="6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeDasharray="2.6 2.2"
      />
    </svg>
  );
}

export function StepArrow({ active, vertical }: { active: boolean; vertical?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width={vertical ? "10" : "8"}
      height={vertical ? "8" : "10"}
      viewBox={vertical ? "0 0 10 8" : "0 0 8 10"}
      className={cn(
        "shrink-0 transition-colors",
        active ? "text-muted-foreground/70" : "text-muted-foreground/30",
      )}
    >
      <path d={vertical ? "M1 1.5L5 6.5L9 1.5Z" : "M1.5 1L6.5 5L1.5 9Z"} fill="currentColor" />
    </svg>
  );
}

export function ToolTiles({ tools }: { tools?: LoopTool[] }) {
  if (!tools?.length) return null;
  return (
    <span className="flex shrink-0 items-center -space-x-0.5" aria-hidden="true">
      {tools.slice(0, 3).map((tool) => (
        <span key={tool.name} className={loopStates.toolTile} title={tool.name}>
          {tool.logo}
        </span>
      ))}
    </span>
  );
}

export function statusBadge(status: LoopStatus): string {
  const tones: Record<LoopStatus, string> = {
    running: "bg-info-soft text-info",
    done: "bg-success-soft text-success",
    failed: "bg-destructive-soft text-destructive",
    queued: "bg-muted text-muted-foreground",
  };
  return cn(loopStates.badge, tones[status]);
}

export function statusLabel(
  status: LoopStatus,
  labels: AgentLoopLabels = DEFAULT_AGENT_LOOP_LABELS,
): string {
  return loopStatusText(status, labels);
}
