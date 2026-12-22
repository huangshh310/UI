import { cn } from "@matt-ui/utils";
import { Check, ChevronDown, X } from "lucide-react";
import { GateDiffBlock } from "./approval-gates.card.js";
import type { ApprovalGate, ApprovalGatesLabels } from "./approval-gates.types.js";

function DecidedDetail({ gate, labels }: { gate: ApprovalGate; labels: ApprovalGatesLabels }) {
  if (gate.note) {
    return (
      <p className="m-0 px-2 py-1.5 text-[12.5px] text-muted-foreground wrap-anywhere">
        {labels.notePrefix(gate.note)}
      </p>
    );
  }
  if (!gate.diff?.length) return null;
  return (
    <div className="px-1 pb-1.5">
      {gate.diff.map((file) => (
        <GateDiffBlock key={file.file} {...file} labels={labels} />
      ))}
    </div>
  );
}

function DecidedIcon({ rejected }: { rejected: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-4 shrink-0 place-items-center rounded-full",
        rejected ? "bg-muted text-muted-foreground" : "bg-success/15 text-success",
      )}
    >
      {rejected ? <X size={10} /> : <Check size={10} />}
    </span>
  );
}

function DecidedRow({
  gate,
  expanded,
  labels,
  onToggle,
}: {
  gate: ApprovalGate;
  expanded: boolean;
  labels: ApprovalGatesLabels;
  onToggle: () => void;
}) {
  return (
    <>
      <button
        type="button"
        aria-expanded={expanded}
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center gap-2 rounded-[9px] border-0 bg-transparent px-2 py-1.5 text-left font-sans text-[13px] outline-none hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <DecidedIcon rejected={gate.status === "rejected"} />
        <span className="min-w-0 flex-1 truncate font-medium">{gate.action}</span>
        <span className="hidden shrink-0 text-muted-foreground @min-[420px]:inline">
          {gate.agent}
        </span>
        <span className="shrink-0 text-muted-foreground">
          {labels.statusName(gate.status)}
          {gate.at ? <span className="hidden @min-[340px]:inline"> · {gate.at}</span> : null}
        </span>
        <ChevronDown
          aria-hidden
          size={13}
          className={cn(
            "shrink-0 text-muted-foreground transition-transform",
            expanded && "rotate-180",
          )}
        />
      </button>
      {expanded && <DecidedDetail gate={gate} labels={labels} />}
    </>
  );
}

export function DecidedList({
  gates,
  open,
  labels,
  onToggle,
}: {
  gates: readonly ApprovalGate[];
  open: ReadonlySet<string>;
  labels: ApprovalGatesLabels;
  onToggle: (id: string) => void;
}) {
  if (!gates.length) return null;
  return (
    <div data-slot="gate-decided-list" className="mt-1">
      <div className="px-1 text-[10.5px] leading-4 font-medium tracking-wide text-muted-foreground uppercase">
        {labels.decidedHeading}
      </div>
      <ul className="m-0 mt-1 grid list-none gap-1 p-0">
        {gates.map((gate) => (
          <li key={gate.id} data-slot="gate-decided">
            <DecidedRow
              gate={gate}
              expanded={open.has(gate.id)}
              labels={labels}
              onToggle={() => onToggle(gate.id)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
