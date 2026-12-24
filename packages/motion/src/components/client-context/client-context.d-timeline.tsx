"use client";

import { FileType, getFileType } from "@matt-ui/ui/file-type";
import { cn } from "@matt-ui/utils";
import { FileText, Folder, MessageSquare, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { parseContextMentions } from "./client-context.a-model.js";
import { AuthorAvatarChip } from "./client-context.d-composer.js";
import type {
  ClientContextEntry,
  ClientContextFile,
  ClientContextLabels,
  ClientContextStyleVariant,
} from "./client-context.types.js";

const EntryKindBadge = ({ entry }: { entry: ClientContextEntry }) => {
  if (entry.kind === "integration") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-(--ui-palette-purple) text-[11px] font-semibold text-white"
      >
        {(entry.app ?? "A").charAt(0).toUpperCase()}
      </span>
    );
  }
  const Icon = entry.kind === "files" ? Folder : entry.kind === "report" ? FileText : MessageSquare;
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      <Icon className="size-3.5" />
    </span>
  );
};

const EntryFilesInline = ({ files }: { files: readonly ClientContextFile[] }) => (
  <span className="inline-flex flex-wrap items-center gap-1.5">
    {files.map((file) => {
      const ft = getFileType(file.name);
      return (
        <span
          key={file.id}
          className="inline-flex items-center gap-1 text-xs font-medium text-foreground underline decoration-border decoration-dashed underline-offset-4"
        >
          <FileType type={ft === "empty" ? (file.kind ?? "doc") : ft} size="sm" />
          <span>{file.name}</span>
        </span>
      );
    })}
  </span>
);

const EntryRichText = ({
  text,
  reportTitles,
  onSelectReport,
}: {
  text: string;
  reportTitles: readonly string[];
  onSelectReport: (title: string) => void;
}) => {
  const segments = parseContextMentions(text, reportTitles);
  return (
    <p className="m-0 text-[13px] leading-relaxed text-foreground">
      {segments.map((seg, idx) =>
        seg.type === "mention" ? (
          <button
            key={`${seg.value}-${idx}`}
            type="button"
            onClick={() => onSelectReport(seg.value)}
            className="mx-0.5 inline-flex cursor-pointer appearance-none items-center gap-1 rounded-[5px] border-0 bg-info/12 px-1.5 py-0.5 align-baseline text-xs font-medium text-info transition-colors duration-(--ui-duration-fast) outline-none hover:bg-info/18 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
          >
            <FileText className="size-3 shrink-0" aria-hidden="true" />
            <span>{seg.value}</span>
          </button>
        ) : (
          <span key={idx}>{seg.value}</span>
        ),
      )}
    </p>
  );
};

const EntryHeaderMeta = ({
  entry,
  labels,
  onSelectReport,
}: {
  entry: ClientContextEntry;
  labels: ClientContextLabels;
  onSelectReport: (title: string) => void;
}) => {
  if (entry.kind === "integration") {
    return (
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="text-muted-foreground">{labels.actionConnectedApp}</span>
        <span className="font-semibold text-foreground">{entry.app}</span>
        <span className="text-muted-foreground tabular-nums">{entry.timestamp}</span>
      </div>
    );
  }
  const verb =
    entry.kind === "report"
      ? labels.actionGeneratedReport
      : entry.kind === "files"
        ? labels.actionAddedFiles
        : labels.actionAddedContext;

  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs">
      <AuthorAvatarChip initials={entry.authorInitials} name={entry.author} />
      <span className="font-semibold text-foreground">{entry.author}</span>
      <span className="text-muted-foreground">{verb}</span>
      {entry.kind === "report" && entry.reportTitle && (
        <button
          type="button"
          onClick={() => onSelectReport(entry.reportTitle!)}
          className="cursor-pointer appearance-none border-0 bg-transparent p-0 text-xs font-medium text-foreground underline decoration-border underline-offset-4 outline-none hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {entry.reportTitle}
        </button>
      )}
      {entry.kind === "files" && entry.files && entry.files.length > 0 && (
        <EntryFilesInline files={entry.files} />
      )}
      <span className="text-muted-foreground tabular-nums">{entry.timestamp}</span>
    </div>
  );
};

const TimelineEmptyState = ({
  query,
  hasFilter,
  labels,
  onResetFilters,
}: {
  query: string;
  hasFilter: boolean;
  labels: ClientContextLabels;
  onResetFilters: () => void;
}) => (
  <div className="px-4 py-8 text-center text-xs text-muted-foreground">
    {hasFilter ? (
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <span>{labels.emptyFilterSummary(query || labels.filterLabel)}</span>
        <button
          type="button"
          onClick={onResetFilters}
          className="cursor-pointer appearance-none border-0 bg-transparent p-0 text-xs font-medium text-foreground underline underline-offset-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {labels.showEverythingAction}
        </button>
      </div>
    ) : (
      <p className="m-0">{labels.emptyTimelineHint}</p>
    )}
  </div>
);

const TimelineItemBody = ({
  text,
  reportTitles,
  variant,
  onSelectReport,
}: {
  text?: string;
  reportTitles: readonly string[];
  variant: ClientContextStyleVariant;
  onSelectReport: (title: string) => void;
}) => {
  if (!text) return null;
  return (
    <div
      className={cn(
        variant === "classic" &&
          "rounded-xl bg-secondary/45 px-3 py-2 shadow-[0_0_0_0.5px_var(--ui-border)]",
      )}
    >
      <EntryRichText text={text} reportTitles={reportTitles} onSelectReport={onSelectReport} />
    </div>
  );
};

const TimelineItemRow = ({
  entry,
  reportTitles,
  variant,
  reduced,
  labels,
  onSelectReport,
  onRemoveEntry,
}: {
  entry: ClientContextEntry;
  reportTitles: readonly string[];
  variant: ClientContextStyleVariant;
  reduced: boolean | null;
  labels: ClientContextLabels;
  onSelectReport: (title: string) => void;
  onRemoveEntry: (entryId: string) => void;
}) => (
  <motion.li
    layout={!reduced}
    initial={reduced ? false : { opacity: 0, y: -8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: reduced ? 0 : 0.2 }}
    className="group/entry relative flex items-start gap-2.5"
  >
    <div className="relative z-1 pt-0.5">
      <EntryKindBadge entry={entry} />
    </div>
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <div className="flex items-start justify-between gap-2">
        <EntryHeaderMeta entry={entry} labels={labels} onSelectReport={onSelectReport} />
        <button
          type="button"
          aria-label={labels.removeEntryLabel}
          onClick={() => onRemoveEntry(entry.id)}
          className="box-border inline-flex size-5 shrink-0 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground opacity-0 transition-opacity duration-(--ui-duration-fast) outline-none group-hover/entry:opacity-100 group-focus-within/entry:opacity-100 hover:bg-secondary hover:text-foreground focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          <X className="size-3" aria-hidden="true" />
        </button>
      </div>
      <TimelineItemBody
        text={entry.text}
        reportTitles={reportTitles}
        variant={variant}
        onSelectReport={onSelectReport}
      />
    </div>
  </motion.li>
);

export interface ClientContextTimelineProps {
  entries: readonly ClientContextEntry[];
  reportTitles: readonly string[];
  variant: ClientContextStyleVariant;
  query: string;
  hasFilter: boolean;
  labels: ClientContextLabels;
  onSelectReport: (title: string) => void;
  onRemoveEntry: (entryId: string) => void;
  onResetFilters: () => void;
}

export const ClientContextTimeline = (props: ClientContextTimelineProps) => {
  const reduced = useReducedMotion();
  if (props.entries.length === 0) {
    return (
      <TimelineEmptyState
        query={props.query}
        hasFilter={props.hasFilter}
        labels={props.labels}
        onResetFilters={props.onResetFilters}
      />
    );
  }

  return (
    <ul
      data-slot="client-context-timeline"
      className={cn(
        "relative m-0 flex list-none flex-col gap-3.5 px-4 pt-1 pb-4",
        props.variant === "classic" &&
          "before:pointer-events-none before:absolute before:top-4 before:bottom-6 before:left-[27px] before:w-px before:bg-border/60",
      )}
    >
      <AnimatePresence initial={false}>
        {props.entries.map((entry) => (
          <TimelineItemRow
            key={entry.id}
            entry={entry}
            reportTitles={props.reportTitles}
            variant={props.variant}
            reduced={reduced}
            labels={props.labels}
            onSelectReport={props.onSelectReport}
            onRemoveEntry={props.onRemoveEntry}
          />
        ))}
      </AnimatePresence>
    </ul>
  );
};
