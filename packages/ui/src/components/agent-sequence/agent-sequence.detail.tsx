import { cn } from "@matt-ui/utils";
import { ArrowRight, X } from "lucide-react";
import { SequenceMark } from "./agent-sequence.diagram.js";
import type { SeqColumn, SeqRow } from "./agent-sequence.model.js";
import { useSequenceCard, type SequenceSelection } from "./agent-sequence.state.js";
import type { AgentSequenceLabels } from "./agent-sequence.types.js";
import { seqPanel, seqTag } from "./agent-sequence.variants.js";

function personCounts(
  column: SeqColumn,
  labels: AgentSequenceLabels,
  formatDuration: (ms: number) => string,
): [string, string | number][] {
  const base: [string, string | number][] = [
    [labels.statSent, column.sent],
    [labels.statReceived, column.received],
  ];
  if (column.kind !== "person") {
    base.push(
      [column.kind === "tool" ? labels.statCalls : labels.statTasks, column.calls],
      [labels.statBusy, formatDuration(column.busy)],
    );
  }
  return base;
}

function SequencePerson({
  column,
  working,
  labels,
  formatDuration,
}: {
  column: SeqColumn;
  working: boolean;
  labels: AgentSequenceLabels;
  formatDuration: (ms: number) => string;
}) {
  const { person, kind } = column;
  const counts = personCounts(column, labels, formatDuration);
  const kindLabel = { agent: labels.kindAgent, tool: labels.kindTool, person: labels.kindPerson }[
    kind
  ];
  return (
    <>
      <div className="flex items-center gap-1.5 pr-6 text-[13px] font-medium">
        <SequenceMark column={column} working={working} />
        {person.name}
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        <span className={seqTag}>{kindLabel}</span>
        {kind !== "person" && (
          <span className={seqTag}>{working ? labels.statusWorking : labels.statusIdle}</span>
        )}
        {person.model && <span className={seqTag}>{person.model}</span>}
      </div>
      {person.description && <p className="m-0 mt-2 text-muted-foreground">{person.description}</p>}
      <dl className="m-0 mt-3 flex gap-3 tabular-nums">
        {counts.map(([label, value]) => (
          <div key={label} className="min-w-0 flex-1">
            <dt className="text-[11px] text-muted-foreground">{label}</dt>
            <dd className="m-0 font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function replyTiming(
  row: SeqRow,
  running: boolean,
  labels: AgentSequenceLabels,
  formatDuration: (ms: number) => string,
) {
  const { from, to, at, message, pair } = row;
  if (from === to) return null;
  const reply = message.kind === "reply";
  if (!reply && !pair && running && !message.status) return labels.waitingReply;
  if (at === undefined || pair?.at === undefined) return null;
  const duration = formatDuration(Math.abs(at - pair.at));
  return reply ? labels.durationReply(duration) : labels.durationCall(duration);
}

function SequenceTags({ row, labels }: { row: SeqRow; labels: AgentSequenceLabels }) {
  const { from, to, message, status } = row;
  const tone =
    message.status === "failed"
      ? "text-destructive"
      : message.status === "waiting"
        ? "text-warning"
        : undefined;
  return (
    <div className="mt-2 flex flex-wrap gap-1">
      <span className={cn(seqTag, tone)}>
        {from === to
          ? labels.typeNote
          : message.kind === "reply"
            ? labels.typeReply
            : labels.typeCall}
      </span>
      {status && <span className={cn(seqTag, tone, "bg-current/10")}>{status}</span>}
      {message.frame && <span className={cn(seqTag, "uppercase")}>{message.frame}</span>}
    </div>
  );
}

const MessageParties = ({ from, to }: { from: SeqColumn; to: SeqColumn }) => (
  <div className="flex items-center gap-1.5 pr-5">
    <SequenceMark column={from} working={false} />
    <span className="truncate">{from.person.name}</span>
    {from !== to && (
      <>
        <ArrowRight className="shrink-0 text-muted-foreground" aria-hidden size={12} />
        <SequenceMark column={to} working={false} />
        <span className="truncate">{to.person.name}</span>
      </>
    )}
  </div>
);

function SequenceMessage({
  row,
  running,
  labels,
  formatDuration,
}: {
  row: SeqRow;
  running: boolean;
  labels: AgentSequenceLabels;
  formatDuration: (ms: number) => string;
}) {
  const { from, to, message, time } = row;
  const timing = replyTiming(row, running, labels, formatDuration);
  return (
    <>
      <MessageParties from={from} to={to} />
      {message.label && (
        <p
          className={cn(
            "m-0 mt-2 text-[13px] font-medium",
            message.status === "failed" && "text-destructive",
            message.status === "waiting" && "text-warning",
          )}
        >
          {message.label}
        </p>
      )}
      <SequenceTags row={row} labels={labels} />
      {message.detail && (
        <pre className="m-0 mt-2 rounded-md bg-muted/70 p-2 font-mono text-[11px] whitespace-pre-wrap">
          {message.detail}
        </pre>
      )}
      {(time || timing) && (
        <div className="mt-2 flex flex-wrap gap-x-3 text-muted-foreground tabular-nums">
          {time && <span>{labels.sentAt(time)}</span>}
          {timing && <span>{timing}</span>}
        </div>
      )}
    </>
  );
}

interface SeqDetailProps {
  id: string;
  selection: SequenceSelection;
  item: SeqColumn | SeqRow;
  running: boolean;
  labels: AgentSequenceLabels;
  formatDuration: (ms: number) => string;
  close: (restore: boolean) => void;
}

export function SequenceDetail({
  id,
  selection,
  item,
  running,
  labels,
  formatDuration,
  close,
}: SeqDetailProps) {
  const ref = useSequenceCard(selection, close);
  return (
    <dialog
      id={id}
      ref={ref}
      data-slot="sequence-detail"
      aria-label={"message" in item ? item.message.label || item.name : item.person.name}
      className={cn(seqPanel, "block")}
    >
      <button
        type="button"
        aria-label={labels.closeDetail}
        className="absolute top-1.5 right-1.5 grid size-6 cursor-pointer place-items-center rounded-md border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:before:absolute pointer-coarse:before:-inset-2"
        onClick={() => close(true)}
      >
        <X size={13} />
      </button>
      {"message" in item ? (
        <SequenceMessage
          row={item}
          running={running}
          labels={labels}
          formatDuration={formatDuration}
        />
      ) : (
        <SequencePerson
          column={item}
          working={running && item.active}
          labels={labels}
          formatDuration={formatDuration}
        />
      )}
    </dialog>
  );
}
