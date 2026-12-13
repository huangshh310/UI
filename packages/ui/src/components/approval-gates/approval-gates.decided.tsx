import { cn } from "@matt-ui/utils";
import { Check, ChevronDown, X } from "lucide-react";
import { GateDiffBlock } from "./approval-gates.card.js";
import type { ApprovalGate } from "./approval-gates.types.js";
import { gateStatusName } from "./approval-gates.variants.js";

function DecidedDetail({ gate }: { gate: ApprovalGate }) {
  if (gate.note)
    return (
      <p className="m-0 px-2 py-1.5 text-[12.5px] text-muted-foreground wrap-anywhere">
        备注：{gate.note}
      </p>
    );
  if (!gate.diff?.length) return null;
  return (
    <div className="px-1 pb-1.5">
      {gate.diff.map((file) => (
        <GateDiffBlock key={file.file} {...file} />
      ))}
    </div>
  );
}
function DecidedRow({
  gate,
  expanded,
  onToggle,
}: {
  gate: ApprovalGate;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      <button
        type="button"
        aria-expanded={expanded}
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center gap-2 rounded-[9px] border-0 bg-transparent px-2 py-1.5 text-left font-sans text-[13px] outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span
          aria-hidden
          className={cn(
            "grid size-4 shrink-0 place-items-center rounded-full",
            gate.status === "rejected"
              ? "bg-muted text-muted-foreground"
              : "bg-success/15 text-success",
          )}
        >
          {gate.status === "rejected" ? <X size={10} /> : <Check size={10} />}
        </span>
        <span className="min-w-0 flex-1 truncate font-medium">{gate.action}</span>
        <span className="hidden shrink-0 text-muted-foreground @min-[420px]:inline">
          {gate.agent}
        </span>
        <span className="shrink-0 text-muted-foreground">
          {gateStatusName[gate.status]}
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
      {expanded && <DecidedDetail gate={gate} />}
    </>
  );
}
export function DecidedList({
  gates,
  open,
  onToggle,
}: {
  gates: readonly ApprovalGate[];
  open: ReadonlySet<string>;
  onToggle: (id: string) => void;
}) {
  if (!gates.length) return null;
  return (
    <div className="mt-1">
      <div className="px-1 text-[10.5px] leading-4 font-medium tracking-wide text-muted-foreground uppercase">
        已决定
      </div>
      <ul className="m-0 mt-1 grid list-none gap-1 p-0">
        {gates.map((gate) => (
          <li key={gate.id}>
            <DecidedRow
              gate={gate}
              expanded={open.has(gate.id)}
              onToggle={() => onToggle(gate.id)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
