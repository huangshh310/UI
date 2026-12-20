import { cn } from "@matt-ui/utils";
import { ChevronRight } from "lucide-react";
import { motion, useMotionValue } from "motion/react";
import type { HTMLAttributes } from "react";
import { FinderIcon, FolderProgress } from "./agent-finder.art.js";
import { entryKey, type ExplorerKeys } from "./agent-finder.keys.js";
import { useFinderText } from "./agent-finder.context.js";
import { EntryMenu } from "./agent-finder.menu.js";
import {
  entryLabel,
  entryName,
  finderFileType,
  finderStatus,
  hasItems,
  type FinderEntry,
} from "./agent-finder.model.js";
import type { AgentFinderLabels } from "./agent-finder.types.js";
import { finderColumns, finderDot, finderFocus } from "./agent-finder.variants.js";

const dotStyle = ({ agent, file }: FinderEntry) =>
  file ? (file.failed ? "failed" : "idle") : (agent.status ?? "idle");
const Dot = ({ entry }: { entry: FinderEntry }) => {
  const color = finderDot[dotStyle(entry)];
  return color ? (
    <span
      aria-hidden="true"
      className={cn("size-1.5 shrink-0 rounded-full ring-1 ring-card/80", color)}
    />
  ) : null;
};
interface EntryProps {
  entry: FinderEntry;
  ctx: ExplorerKeys;
  mutable: boolean;
}
const LabelRow = ({ entry, ctx }: { entry: FinderEntry; ctx: ExplorerKeys }) => {
  const { agent, file, key, depth } = entry;
  const expanded = ctx.state.expanded.has(key);
  return (
    <td
      className="flex min-w-0 items-center gap-1.5"
      style={{ paddingLeft: Math.min(depth * 14, 56) }}
    >
      <span data-disclosure="" className="flex size-4 shrink-0 items-center justify-center">
        {!file && hasItems(agent) && (
          <ChevronRight
            className={cn(
              "size-3.5 transition-transform duration-(--ui-duration-fast)",
              expanded && "rotate-90",
            )}
            aria-hidden="true"
          />
        )}
      </span>
      <FinderIcon agent={agent} file={file} size={16} />
      <span className="truncate">{entryName(entry)}</span>
      <Dot entry={entry} />
    </td>
  );
};

const RowCells = ({ entry, ctx }: Pick<EntryProps, "entry" | "ctx">) => {
  const { agent, file } = entry;
  const logo = file ? file.logo : agent.logo;
  const { labels, format } = useFinderText();
  return (
    <>
      <LabelRow entry={entry} ctx={ctx} />
      <td className="truncate">
        {file ? finderFileType(file, labels) : finderStatus(agent, labels)}
      </td>
      <td className="hidden min-w-0 items-center gap-1 @min-[496px]/files:flex">
        {logo && (
          <span aria-hidden="true" className="flex shrink-0 [&_svg]:size-3.5">
            {logo}
          </span>
        )}
        <span className="truncate">{file ? file.tool : agent.model}</span>
      </td>
      <td className="hidden truncate text-right tabular-nums @min-[340px]/files:block">
        {file ? file.size : agent.tokens === undefined ? "" : format(agent.tokens, "tokens")}
      </td>
    </>
  );
};

const IconLabel = ({ entry, selected }: { entry: FinderEntry; selected: boolean }) => {
  const { agent, file } = entry;
  return (
    <>
      <span
        className={cn(
          "relative flex size-[74px] max-w-full shrink-0 items-center justify-center rounded-lg",
          selected && "bg-foreground/10",
        )}
      >
        <FinderIcon agent={agent} file={file} size={56} />
        {!file && agent.status === "running" && <FolderProgress value={agent.progress} />}
      </span>
      <span
        data-finder-highlight={selected || undefined}
        className={cn(
          "mt-1 inline-flex max-w-full items-center justify-center gap-1 rounded-sm px-1 py-px",
          selected && "text-primary-foreground",
        )}
      >
        <Dot entry={entry} />
        <span className="line-clamp-2 min-w-0 text-center wrap-anywhere">{entryName(entry)}</span>
      </span>
    </>
  );
};

const entryEvents = (entry: FinderEntry, ctx: ExplorerKeys, labels: AgentFinderLabels) => {
  const { state } = ctx;
  const props: HTMLAttributes<HTMLElement> = {
    title: entryName(entry),
    "aria-label": entryLabel(entry, labels),
    tabIndex: (state.current ?? state.rows[0]) === entry ? 0 : -1,
    onFocus: (e) => {
      state.returnTo.current = e.currentTarget;
    },
    onClick: (e) => {
      state.select(entry);
      if (
        !entry.file &&
        hasItems(entry.agent) &&
        (e.target as Element).closest("[data-disclosure]")
      )
        state.toggle(entry.key);
    },
    onDoubleClick: (e) => {
      if (!(e.target as Element).closest("[data-disclosure]")) state.perform("open", entry);
    },
    onKeyDown: (e) => {
      ctx.shortcuts(e);
      if (!e.defaultPrevented) entryKey(e, entry, ctx);
    },
  };
  return { ...props, "data-finder-entry": entry.key };
};

const MovableIcon = ({ entry, ctx }: Pick<EntryProps, "entry" | "ctx">) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  return (
    <motion.div
      style={{ x, y }}
      onPanStart={() => ctx.state.select(entry)}
      onPan={(_, info) => {
        x.set(info.offset.x);
        y.set(info.offset.y);
      }}
      onPanEnd={(event, info) => {
        x.set(0);
        y.set(0);
        if (event.type !== "pointercancel") ctx.move(entry.key, info.offset.x, info.offset.y);
      }}
      className="flex flex-col items-center"
    >
      <IconLabel entry={entry} selected={ctx.state.current === entry} />
    </motion.div>
  );
};

const renderEntry = ({
  entry,
  ctx,
  labels,
}: Pick<EntryProps, "entry" | "ctx"> & { labels: AgentFinderLabels }) => {
  const { state, layout } = ctx;
  const selected = state.current === entry;
  const position = layout.positions.get(entry.key)!;
  const events = entryEvents(entry, ctx, labels);
  if (!ctx.icons)
    return (
      <tr
        {...events}
        data-finder-highlight={selected || undefined}
        aria-selected={selected}
        aria-level={entry.depth + 1}
        aria-expanded={
          !entry.file && hasItems(entry.agent) ? state.expanded.has(entry.key) : undefined
        }
        className={cn(
          finderColumns,
          finderFocus,
          "h-6 cursor-default gap-1 rounded-md pr-2 pl-1 select-none [@media(pointer:coarse)]:h-10",
          selected ? "text-primary-foreground" : "odd:bg-muted/50",
        )}
      >
        <RowCells entry={entry} ctx={ctx} />
      </tr>
    );
  return (
    <div
      {...events}
      role={"option" as const}
      aria-selected={selected}
      className={cn(finderFocus, "absolute h-[114px] cursor-default rounded-lg select-none")}
      style={{ left: position.x, top: position.y, width: layout.size }}
    >
      <MovableIcon entry={entry} ctx={ctx} />
    </div>
  );
};
export const FinderItem = ({ entry, ctx, mutable }: EntryProps) => {
  const { state } = ctx;
  const { labels } = useFinderText();
  return (
    <EntryMenu
      entry={entry}
      mutable={mutable}
      action={(id) => state.perform(id, entry)}
      select={() => state.select(entry)}
    >
      {renderEntry({ entry, ctx, labels })}
    </EntryMenu>
  );
};

export const ColumnNames = () => {
  const { labels } = useFinderText();
  return (
    <tr
      className={cn(
        finderColumns,
        "text-left [&_th]:font-normal sticky top-0 z-(--ui-z-sticky) h-7 gap-1 bg-card pr-2 pl-1 text-[11px] text-muted-foreground",
      )}
    >
      <th className="pl-6">{labels.columnName}</th>
      <th>{labels.columnStatus}</th>
      <th className="hidden @min-[496px]/files:block">{labels.columnModel}</th>
      <th className="hidden text-right @min-[340px]/files:block">{labels.columnSize}</th>
    </tr>
  );
};
