import { cn } from "@matt-ui/utils";
import { File, FlaskConical, Layers, Search, Settings, SquareTerminal, Wrench } from "lucide-react";
import type { ContextEntry, ContextEntryApp } from "./context-compaction.types.js";
import { summaryStats, type CompactionView } from "./context-compaction.utils.js";
import { entryColors } from "./context-compaction.variants.js";

export const PixelMark = ({ agent = false }: { agent?: boolean }) => (
  <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
    <path
      d={
        agent
          ? "M5 0h3v3H5zM0 4h3v3H0zM9 4h3v3H9zM0 9h3v3H0zM9 9h3v3H9z"
          : "M0 0h3v3H0zM4.5 0h3v3h-3zM9 0h3v3H9zM0 4.5h3v3H0zM4.5 4.5h3v3h-3zM9 4.5h3v3H9zM0 9h3v3H0zM4.5 9h3v3h-3zM9 9h3v3H9z"
      }
    />
  </svg>
);

const entryIcons = {
  system: <Settings size={15} strokeWidth={1.65} />,
  tools: <Wrench size={15} strokeWidth={1.65} />,
  summary: <Layers size={15} strokeWidth={1.65} />,
};

const EntryIcon = ({ entry }: { entry: ContextEntry }) => {
  const { kind, label } = entry;
  if (kind === "user" || kind === "assistant") return <PixelMark agent={kind === "assistant"} />;
  if (kind === "file") {
    const ext = label.split(".").at(-1);
    return (
      <span className="relative grid place-items-center">
        <File size={18} strokeWidth={1.25} className="text-muted-foreground/50" />
        {ext && ext.length <= 3 && (
          <span className="absolute bottom-0.5 text-[5px] leading-none font-bold text-trail-strong uppercase">
            {ext}
          </span>
        )}
      </span>
    );
  }
  if (kind !== "tool") return entryIcons[kind];
  if (label.startsWith("search")) return <Search size={15} strokeWidth={1.65} />;
  if (label.startsWith("run_tests")) return <FlaskConical size={15} strokeWidth={1.65} />;
  return <SquareTerminal size={15} strokeWidth={1.65} />;
};

const AppMark = ({ app }: { app: ContextEntryApp }) => (
  <span
    aria-hidden="true"
    style={{ color: app.color, backgroundColor: app.tile }}
    className="grid size-4 shrink-0 place-items-center rounded-sm bg-popover text-[10px] leading-none font-semibold text-popover-foreground shadow-xs ring-1 ring-border [&_svg]:size-3"
  >
    {app.icon ??
      (app.path ? (
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d={app.path} />
        </svg>
      ) : (
        app.name.slice(0, 1)
      ))}
  </span>
);

const EntryMeta = ({ entry, view }: { entry: ContextEntry; view: CompactionView }) => {
  if (entry.kind === "summary") {
    const { count, before } = summaryStats(entry, view);
    return (
      <span className="hidden shrink-0 gap-1 text-xs text-muted-foreground @[390px]:flex">
        {count}
        {count && before && " · "}
        {before && <s>{before}</s>}
      </span>
    );
  }
  const { apps } = entry;
  if (!apps?.length) return null;
  const extra = (entry.total ?? apps.length) - 3;
  return (
    <span className="ml-3 flex shrink-0 -space-x-0.5">
      {apps.slice(0, 3).map((app) => (
        <AppMark key={app.name} app={app} />
      ))}
      {extra > 0 && <span className="pl-1.5 text-xs text-muted-foreground">+{extra}</span>}
    </span>
  );
};

export const EntryContent = ({
  entry,
  view,
  preview = false,
}: {
  entry: ContextEntry;
  view: CompactionView;
  preview?: boolean;
}) => {
  const { kind, label, tokens } = entry;
  return (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "grid size-4 shrink-0 place-items-center",
          kind === "user" ? "text-foreground" : entryColors[kind],
        )}
      >
        <EntryIcon entry={entry} />
      </span>
      <span
        className={cn(
          "min-w-0 truncate",
          (kind === "system" || kind === "tools" || preview) && "text-muted-foreground",
        )}
      >
        {label}
      </span>
      {!preview && <EntryMeta entry={entry} view={view} />}
      <span className="ml-auto shrink-0 text-right text-xs text-muted-foreground tabular-nums">
        {view.formatValue(tokens)}
      </span>
    </>
  );
};

export const EntryPreview = ({ entry, view }: { entry: ContextEntry; view: CompactionView }) => {
  const { count, before } = summaryStats(entry, view);
  const summary = entry.kind === "summary";
  const formatted = view.formatValue(entry.tokens);
  return (
    <>
      <div className="mb-1.5 flex items-center justify-between gap-2 font-medium">
        <span className="min-w-0 truncate">
          {summary && count ? view.labels.summaryTitle(count) : entry.label}
        </span>
        <span className="shrink-0 text-xs font-normal text-muted-foreground tabular-nums">
          {before && `${before} → `}
          {summary ? formatted : view.labels.tokens(formatted)}
        </span>
      </div>
      {entry.apps && (
        <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-xs text-muted-foreground">
          {entry.apps.map((app) => (
            <div key={app.name} className="flex h-6 items-center gap-2">
              <AppMark app={app} />
              <span className="truncate">{app.name}</span>
            </div>
          ))}
        </div>
      )}
      {entry.replaces?.map((item) => (
        <div key={item.id} className="flex h-6 items-center gap-2 text-xs">
          <EntryContent entry={item} view={view} preview />
        </div>
      ))}
    </>
  );
};
