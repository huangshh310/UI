import { cn } from "@matt-ui/utils";
import { Circle, CircleX, Clock3, Target, Wrench } from "lucide-react";
import type { ReactNode } from "react";
import { machineCount, type MachineNode } from "./agent-state-machine.model.js";
import type {
  AgentStateMachineBaseProps,
  AgentStateMachineLabels,
  MachineState,
} from "./agent-state-machine.types.js";
import { machineTone } from "./agent-state-machine.variants.js";

function MachinePixels({ seed, working }: { seed: string; working: boolean }) {
  const pattern = Array.from(seed).reduce((acc, c) => (acc * 31 + c.charCodeAt(0)) & 511, 0) | 341;
  return (
    <svg
      aria-hidden
      data-slot={working ? "machine-working" : "machine-mark"}
      viewBox="0 0 12 12"
      fill="currentColor"
      className="size-3 shrink-0 text-palette-blue"
    >
      {Array.from({ length: 9 }, (_, n) =>
        pattern & (1 << n) ? (
          <rect key={n} x={4 * (n % 3)} y={Math.floor(n / 3) * 4} width="3" height="3" rx=".4" />
        ) : null,
      )}
    </svg>
  );
}

function MachineTools({ tools }: { tools: NonNullable<MachineState["tools"]> }) {
  const clipped = tools.length > 3;
  const tile =
    "grid size-4 shrink-0 place-items-center rounded-sm bg-card text-[9px] text-card-foreground shadow-xs ring-1 ring-border [&_svg]:size-3";
  return (
    <span className="ml-auto flex min-w-0 -space-x-1 overflow-clip p-px">
      {tools.slice(0, clipped ? 2 : 3).map((tool) => (
        <span className={tile} key={tool.name}>
          {tool.logo ?? <Wrench />}
        </span>
      ))}
      {clipped && <span className={tile}>+{tools.length - 2}</span>}
    </span>
  );
}

function MachineIcon({ state, now }: { state: MachineState; now: boolean }) {
  const kind = state.kind ?? "normal";
  const Icon = { normal: Circle, waiting: Clock3, error: CircleX, final: Target }[kind];
  if (now && kind === "normal") return <MachinePixels seed={state.id} working />;
  return (
    <Icon
      size={kind === "normal" ? 8 : 11}
      strokeWidth={kind === "normal" ? 3 : 2}
      className={cn(
        "justify-self-center",
        kind === "normal" ? "text-palette-blue" : machineTone(kind),
      )}
      style={{ color: kind === "normal" ? state.color : undefined }}
    />
  );
}

export function MachineCard({
  node,
  now,
  labels,
  formatValue,
}: {
  node: MachineNode;
  now: boolean;
  labels: AgentStateMachineLabels;
  formatValue: (value: number, compact?: boolean) => string;
}) {
  const { state, visits, time } = node;
  const reached = !!visits || now || !!time;
  return (
    <span
      aria-hidden
      className="grid w-full grid-cols-[12px_minmax(0,1fr)] items-center gap-x-1.5 gap-y-1 px-2.5 text-left"
    >
      <MachineIcon state={state} now={now} />
      <bdi className="truncate text-[13px] leading-4 font-medium">{state.label}</bdi>
      <span
        className={cn(
          "col-start-2 flex h-[18px] items-center gap-1 text-[11px] leading-4 text-muted-foreground",
          now && machineTone(state.kind),
        )}
      >
        <span className="shrink-0 whitespace-nowrap">
          {reached
            ? [time, visits ? machineCount(visits, formatValue, true) : ""]
                .filter(Boolean)
                .join(" · ") || labels.currentState
            : labels.unreached}
        </span>
        {!!state.tools?.length && <MachineTools tools={state.tools} />}
      </span>
    </span>
  );
}

export function MachineHeading({
  agent,
  title,
  active,
  total,
  labels,
  formatValue,
}: {
  agent: AgentStateMachineBaseProps["agent"];
  title?: ReactNode;
  active?: MachineNode;
  total: number | null;
  labels: AgentStateMachineLabels;
  formatValue: (value: number, compact?: boolean) => string;
}) {
  const name = title ?? agent?.name;
  return (
    <div
      data-slot="agent-state-machine-header"
      className="flex flex-wrap items-center gap-x-2 gap-y-1.5 px-5 pt-5 text-xs leading-4 text-muted-foreground"
    >
      {agent && <MachinePixels seed={agent.id ?? agent.name} working={false} />}
      {name && (
        <bdi className="max-w-full truncate text-[13px] font-medium text-foreground">{name}</bdi>
      )}
      {agent?.model && (
        <span className="inline-flex min-w-0 items-center gap-1">
          <span aria-hidden className="[&_svg]:size-3.5">
            {agent.logo}
          </span>
          <bdi className="truncate">{agent.model}</bdi>
        </span>
      )}
      {total !== null && (
        <span className="ml-auto whitespace-nowrap tabular-nums">
          {labels.totalTransitions(formatValue(total, false))}
        </span>
      )}
      <MachineStatus state={active?.state} labels={labels} />
    </div>
  );
}

function MachineStatus({
  state,
  labels,
}: {
  state?: MachineState;
  labels: AgentStateMachineLabels;
}) {
  const kind = state?.kind ?? "normal";
  const status = state ? (kind === "normal" ? labels.runningState(state.label) : state.label) : "";
  return (
    <output
      aria-live="polite"
      className={cn(
        "inline-flex min-w-0 items-center gap-1.5 rounded-md bg-current/10 px-1.5 py-0.5",
        !state && "sr-only",
        machineTone(kind),
      )}
    >
      {kind === "normal" && (
        <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-current" />
      )}
      <bdi className="truncate">{status}</bdi>
    </output>
  );
}
