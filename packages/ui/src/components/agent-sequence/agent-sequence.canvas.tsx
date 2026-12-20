"use client";

import { cn } from "@matt-ui/utils";
import type { CSSProperties, ReactNode } from "react";
import { SequenceDetail } from "./agent-sequence.detail.js";
import { SequenceBackdrop, SequenceLine, SequenceMark } from "./agent-sequence.diagram.js";
import type { SeqModel } from "./agent-sequence.model.js";
import {
  useSequenceEdges,
  useSequenceFocus,
  type useSequenceSelection,
} from "./agent-sequence.state.js";
import type { AgentSequenceLabels } from "./agent-sequence.types.js";
import { seqChip, seqRow } from "./agent-sequence.variants.js";

export type SequenceView = {
  model: SeqModel;
  nav: ReturnType<typeof useSequenceSelection>;
  cardId: string;
  running: boolean;
  times: boolean;
  labels: AgentSequenceLabels;
  formatDuration: (ms: number) => string;
};

export function SequenceHeader({
  title,
  model,
  running,
  format,
  labels,
}: {
  title: ReactNode;
  model: SeqModel | null;
  running: boolean;
  format: (ms: number) => string;
  labels: AgentSequenceLabels;
}) {
  return (
    <div
      data-slot="agent-sequence-header"
      className="mb-4 flex min-h-5 flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground tabular-nums"
    >
      <h2 className="m-0 mr-auto max-w-full truncate text-[13px] leading-5 font-medium text-foreground">
        {title}
      </h2>
      {model && (
        <>
          {running && model.working > 0 ? (
            <span className="inline-flex items-center gap-1 text-info">
              <span className="size-1.5 rounded-full bg-current" />
              {labels.workingCount(model.working)}
            </span>
          ) : (
            model.failures > 0 && (
              <span className="text-destructive">{labels.failureCount(model.failures)}</span>
            )
          )}
          <span>{labels.messageCount(model.rows.length)}</span>
          {model.elapsed !== undefined && <span>{format(model.elapsed)}</span>}
        </>
      )}
    </div>
  );
}

function SequenceHeads({ model, nav, cardId, running }: SequenceView) {
  return (
    <div
      data-slot="sequence-participants"
      className="absolute inset-x-0 top-0 grid h-7 auto-cols-fr grid-flow-col"
    >
      {model.columns.map((column) => {
        const { person } = column;
        const open = nav.item === column;
        return (
          <button
            key={person.id}
            type="button"
            data-seq-id={person.id}
            className={seqChip}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? cardId : undefined}
            onClick={(e) => nav.toggle(e.currentTarget, person.id)}
          >
            <SequenceMark column={column} working={running && column.active} />
            <bdi className="truncate">{person.name}</bdi>
          </button>
        );
      })}
    </div>
  );
}

function SequenceMessages({ model, nav, cardId, times, labels }: SequenceView) {
  const { rows, columns } = model;
  const focus = useSequenceFocus(rows);
  const selected = nav.item && "message" in nav.item ? nav.item : undefined;
  return (
    <ol aria-label={labels.messageListLabel} className="m-0 list-none p-0">
      {rows.map((row, index) => {
        const { message, from, to, name, top } = row;
        const open = selected === row;
        const dim = !!selected && !open && selected.pair !== row;
        return (
          <li
            key={message.id}
            className="absolute inset-x-0"
            style={{ top, height: from === to ? 44 : 36 }}
          >
            <button
              type="button"
              data-slot="sequence-row"
              data-seq-id={message.id}
              tabIndex={row === focus.active ? 0 : -1}
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-controls={open ? cardId : undefined}
              title={message.label}
              className={cn(seqRow, dim && "opacity-35 hover:opacity-90 focus-visible:opacity-100")}
              onFocus={(e) => focus.focus(e.currentTarget, row)}
              onKeyDown={(e) => focus.keyDown(e, index)}
              onClick={(e) => nav.toggle(e.currentTarget, message.id, row)}
            >
              <span className="sr-only">{name}</span>
              <SequenceLine row={row} last={from.index === columns.length - 1} times={times} />
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function SequenceCanvas(view: SequenceView) {
  const { model, running, times, labels } = view;
  const { columns, rows, height, longest } = model;
  const viewport = useSequenceEdges();
  const gutter = times ? `calc(var(--seq-gutter) + ${(longest - 4) * 7}px)` : "0px";
  return (
    <div
      data-slot="sequence-scroll"
      ref={viewport}
      className="overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <div
        className="relative"
        style={
          {
            marginLeft: gutter,
            minWidth: `calc(var(--seq-column) * ${columns.length})`,
            height: rows.length ? height : 88,
          } as CSSProperties
        }
      >
        <SequenceBackdrop model={model} running={running} />
        <SequenceHeads {...view} />
        <SequenceMessages {...view} />
        {!rows.length && (
          <span className="absolute inset-x-0 top-12 text-center text-muted-foreground">
            {running ? labels.waitingMessages : labels.noMessages}
          </span>
        )}
      </div>
    </div>
  );
}

export function SequenceDiagram(view: SequenceView) {
  const { nav, cardId, running, labels, formatDuration } = view;
  return (
    <fieldset
      data-slot="agent-sequence-diagram"
      className="group/sequence relative m-0 min-w-0 border-0 p-0"
      dir="ltr"
    >
      <legend className="sr-only">{labels.diagramLegend}</legend>
      <SequenceCanvas {...view} />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 hidden w-6 bg-linear-to-r from-background to-transparent group-data-left/sequence:block"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-6 bg-linear-to-l from-background to-transparent group-data-right/sequence:block"
      />
      {nav.item && nav.selection && (
        <SequenceDetail
          id={cardId}
          selection={nav.selection}
          item={nav.item}
          close={nav.close}
          running={running}
          labels={labels}
          formatDuration={formatDuration}
        />
      )}
    </fieldset>
  );
}
