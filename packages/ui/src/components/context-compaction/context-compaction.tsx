"use client";

import { Tooltip } from "@base-ui/react/tooltip";
import { cn } from "@matt-ui/utils";
import type { ReactElement } from "react";
import { EntryContent, EntryPreview } from "./context-compaction.details.js";
import { CompactionMeter } from "./context-compaction.meter.js";
import type { ContextCompactionProps, ContextEntry } from "./context-compaction.types.js";
import { entryKinds, summaryAnnouncement } from "./context-compaction.utils.js";
import {
  compactionEnter,
  compactionFocus,
  compactionMotion,
  compactionShell,
  compactionSweep,
  entryColors,
} from "./context-compaction.variants.js";
import { hasPreview, useContextCompaction } from "./use-context-compaction.js";

type WindowState = ReturnType<typeof useContextCompaction>;
interface RowProps {
  entry: ContextEntry;
  index: number;
  state: WindowState;
  pending: boolean;
}

const EntryRow = ({ entry, index, state, pending }: RowProps) => {
  const details = hasPreview(entry);
  const row = (
    <button
      type="button"
      {...state.optionProps(entry, index)}
      onMouseDown={(event) => event.preventDefault()}
      className={cn(
        "relative flex h-8 w-full appearance-none items-center gap-2 overflow-hidden rounded-md border-0 bg-transparent px-2 py-0 text-left font-sans text-[13px] leading-5 font-normal text-inherit outline-none transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
        compactionEnter,
        details && "cursor-pointer",
        state.matches(entry) && "bg-foreground/5",
        pending && "bg-trail/5 text-muted-foreground",
      )}
    >
      {pending && (
        <span
          className={cn(
            compactionSweep,
            "bg-linear-to-r from-transparent via-trail/10 to-transparent",
          )}
        />
      )}
      <span className="sr-only">{entryKinds[entry.kind]} </span>
      <EntryContent entry={entry} />
      <span className="sr-only">
        {entry.kind === "summary" ? summaryAnnouncement(entry) : `${entry.tokens} tokens`}
      </span>
    </button>
  );
  if (!details) return row;
  return <EntryTooltip entry={entry} state={state} index={index} row={row} />;
};

const EntryTooltip = ({
  entry,
  state: { preview, dismiss, optionId, attachPopup },
  index,
  row,
}: Omit<RowProps, "pending"> & { row: ReactElement }) => {
  return (
    <Tooltip.Root
      open={preview === entry.id}
      onOpenChange={(open, event) => {
        if (!open && (event.reason === "outside-press" || event.reason === "escape-key")) dismiss();
      }}
    >
      <Tooltip.Trigger
        id={optionId(index)}
        render={row}
        tabIndex={-1}
        closeOnClick={false}
        delay={0}
      />
      <Tooltip.Portal>
        <Tooltip.Positioner
          side="bottom"
          align="start"
          sideOffset={2}
          className="z-(--ui-z-tooltip) data-[anchor-hidden]:hidden"
        >
          <Tooltip.Popup
            role="tooltip"
            ref={attachPopup}
            onMouseDown={(event) => event.preventDefault()}
            className={cn(
              "box-border max-h-[min(22rem,var(--available-height))] w-[300px] max-w-[var(--available-width)] overflow-y-auto overscroll-contain rounded-xl bg-popover px-3 py-2.5 font-sans text-[13px] leading-5 text-popover-foreground shadow-md ring-1 ring-border [scrollbar-width:thin]",
              compactionEnter,
            )}
          >
            <EntryPreview entry={entry} />
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
};

const legend = ["user", "assistant", "tool", "file", "summary"] as const;
const legendLabels = {
  user: "You",
  assistant: "Agent",
  tool: "Tools",
  file: "Files",
  summary: "Summary",
};

const CompactFooter = ({
  state,
  disabled,
  onCompact,
}: {
  state: WindowState;
  disabled: boolean;
  onCompact: () => void;
}) => (
  <div className="mx-4 flex items-center justify-end gap-2 border-0 border-t border-solid border-border py-2">
    <div
      aria-hidden="true"
      className="mr-auto hidden items-center gap-3.5 text-xs text-muted-foreground @[448px]:flex"
    >
      {legend.map((kind) => (
        <span
          key={kind}
          onMouseEnter={() => state.setLegend(kind)}
          onMouseLeave={() => state.setLegend(undefined)}
          className="flex h-7 items-center gap-1.5 hover:text-foreground"
        >
          <svg className={entryColors[kind]} width="8" height="8" viewBox="0 0 8 8">
            <rect width="8" height="8" rx="2" fill="currentColor" />
          </svg>
          {legendLabels[kind]}
        </span>
      ))}
    </div>
    <button
      type="button"
      disabled={disabled}
      onClick={() => onCompact()}
      className={cn(
        "h-[30px] shrink-0 cursor-pointer appearance-none rounded-lg border border-solid border-border bg-card px-2.5 py-0 font-sans text-[13px] leading-5 font-medium text-card-foreground shadow-xs transition-colors duration-(--ui-duration-fast) enabled:hover:bg-muted enabled:active:bg-accent disabled:cursor-default disabled:text-muted-foreground motion-reduce:transition-none pointer-coarse:min-h-11",
        compactionFocus,
      )}
    >
      Compact now
    </button>
  </div>
);

interface ListProps {
  entries: readonly ContextEntry[];
  state: WindowState;
  busy: ReadonlySet<string>;
  title: string;
  rows: number;
}

const EntryList = ({ entries, state, busy, title, rows }: ListProps) => {
  const summary = entries.find((entry) => entry.kind === "summary");
  return (
    <>
      <output className="sr-only">
        {busy.size ? `Compacting ${busy.size}` : summary && summaryAnnouncement(summary)}
      </output>
      {entries.length ? (
        <div
          {...state.listProps}
          aria-label={`${title} entries`}
          aria-busy={busy.size > 0}
          className={cn(
            "mx-2 mb-2 overflow-x-hidden overflow-y-auto overscroll-contain rounded-md [scrollbar-width:thin] [scrollbar-color:color-mix(in_srgb,currentColor_20%,transparent)_transparent]",
            compactionFocus,
          )}
          style={{ height: `${Math.max(1, rows) * 2}rem` }}
        >
          {entries.map((entry, index) => (
            <EntryRow
              key={entry.id}
              entry={entry}
              index={index}
              state={state}
              pending={busy.has(entry.id)}
            />
          ))}
        </div>
      ) : (
        <div className="grid h-24 place-items-center text-muted-foreground">No context yet</div>
      )}
    </>
  );
};

export const ContextCompaction = ({
  entries,
  limit,
  threshold = 0.8,
  compacting,
  title = "Context",
  model,
  onCompact,
  compactDisabled = false,
  rows = 7,
  className,
  ...props
}: ContextCompactionProps) => {
  const state = useContextCompaction(entries);
  const busy = new Set(compacting);
  return (
    <div data-slot="context-compaction" className={cn(compactionShell, className)} {...props}>
      <style>{compactionMotion}</style>
      <CompactionMeter
        title={title}
        model={model}
        limit={Math.max(1, limit)}
        threshold={Math.max(0, Math.min(1, threshold))}
        entries={entries}
        busy={busy}
        state={state}
      />
      <EntryList entries={entries} state={state} busy={busy} title={title} rows={rows} />
      {onCompact && (
        <CompactFooter
          state={state}
          disabled={compactDisabled || busy.size > 0 || entries.length === 0}
          onCompact={onCompact}
        />
      )}
    </div>
  );
};
