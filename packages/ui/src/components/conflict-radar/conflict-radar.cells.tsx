"use client";

/**
 * ConflictRadar 的单元格：编辑条、悬停/聚焦提示，以及冲突行上跨列的连接线段。
 */
import { cn } from "@matt-ui/utils";
import type {
  ConflictRadarLabels,
  RadarAgent,
  RadarEdit,
  RadarFile,
  RadarFileState,
} from "./conflict-radar.types.js";
import { conflictAgents, overlapNames } from "./conflict-radar.utils.js";
import { radarBarVariants, radarTipStateVariants } from "./conflict-radar.variants.js";

export type CellRole = "edit" | "conflict" | "kept" | "out" | "none";

export const cellRole = (
  file: RadarFile,
  agentId: string,
  picked: string | undefined,
): CellRole => {
  const edit = file.edits.find((e) => e.agentId === agentId);
  if (!edit) return "none";
  const hit = conflictAgents(file);
  if (!hit.has(agentId)) return "edit";
  if (!picked) return "conflict";
  return picked === agentId ? "kept" : "out";
};

const stateWord = (role: CellRole, labels: ConflictRadarLabels): string => {
  switch (role) {
    case "edit":
      return labels.cellChanged;
    case "conflict":
      return labels.cellConflict;
    case "kept":
      return labels.cellKept;
    case "out":
      return labels.cellLeftOut;
    default:
      return "";
  }
};

const CellTip = ({
  agent,
  edit,
  role,
  file,
  agents,
  labels,
}: {
  agent: RadarAgent;
  edit: RadarEdit;
  role: CellRole;
  file: RadarFile;
  agents: RadarAgent[];
  labels: ConflictRadarLabels;
}) => {
  const others = overlapNames(file, agent.id, agents);
  const state =
    edit.active && role !== "kept" && role !== "out" ? labels.cellWriting : stateWord(role, labels);
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1.5 w-max max-w-[240px] -translate-x-1/2 rounded-lg bg-popover px-2.5 py-1.5 opacity-0 shadow-md ring-1 ring-border/60 transition-opacity duration-(--ui-duration-fast) group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transition-none"
    >
      <span className="flex items-center gap-2">
        <b className="text-xs font-semibold text-popover-foreground">{agent.name}</b>
        <span className={radarTipStateVariants({ role: role === "none" ? "edit" : role })}>
          {state}
        </span>
      </span>
      <span className="block text-[11px] leading-4 text-muted-foreground">
        {labels.lines(edit.lines[0], edit.lines[1])}
        {others.length > 0 && ` · ${labels.cellOverlaps(others.join(", "))}`}
      </span>
    </span>
  );
};

/** 冲突行连接线段：首尾列只画半段，中间列整段，拼成一条横线 */
const LinkSegment = ({
  file,
  agents,
  index,
}: {
  file: RadarFile;
  agents: RadarAgent[];
  index: number;
}) => {
  const hit = conflictAgents(file);
  const idx = agents.map((a, i) => (hit.has(a.id) ? i : -1)).filter((i) => i >= 0);
  const a = idx[0];
  const b = idx[idx.length - 1];
  if (a === undefined || b === undefined || index < a || index > b) return null;
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 h-px bg-conflict/60"
      style={{ left: index === a ? "50%" : 0, right: index === b ? "50%" : 0 }}
    />
  );
};

interface RadarCellProps {
  agent: RadarAgent;
  file: RadarFile;
  agents: RadarAgent[];
  picked: string | undefined;
  state: RadarFileState;
  index: number;
  labels: ConflictRadarLabels;
}

const cellSrText = (
  agent: RadarAgent,
  edit: RadarEdit | undefined,
  role: CellRole,
  others: string[],
  labels: ConflictRadarLabels,
) => {
  if (!edit) return labels.cellNoChange(agent.name);
  const word = stateWord(role, labels).toLowerCase();
  const base = `${agent.name} ${word} ${labels.lines(edit.lines[0], edit.lines[1])}`;
  return others.length ? `${base}, ${labels.cellOverlaps(others.join(", "))}` : base;
};

export const RadarCell = ({
  agent,
  file,
  agents,
  picked,
  state,
  index,
  labels,
}: RadarCellProps) => {
  const edit = file.edits.find((e) => e.agentId === agent.id);
  const role = cellRole(file, agent.id, picked);
  const others = edit ? overlapNames(file, agent.id, agents) : [];
  return (
    <td className="group relative h-full border-l border-border/60 p-0 text-center align-middle">
      {state === "conflict" && <LinkSegment file={file} agents={agents} index={index} />}
      <span className="relative inline-flex items-center justify-center">
        <span
          className={cn(
            radarBarVariants({ role }),
            edit?.active &&
              role !== "none" &&
              "after:absolute after:inset-y-0 after:w-1/2 after:animate-[cr-sheen_1.6s_var(--ui-ease-in-out)_infinite] after:bg-linear-to-r after:from-transparent after:via-card/80 after:to-transparent motion-reduce:after:animate-none",
          )}
        />
        {edit && (
          <CellTip
            agent={agent}
            edit={edit}
            role={role}
            file={file}
            agents={agents}
            labels={labels}
          />
        )}
      </span>
      <span className="sr-only">{cellSrText(agent, edit, role, others, labels)}</span>
    </td>
  );
};
