"use client";

import { FileText, Paperclip, X } from "lucide-react";
import { useRef, type ChangeEvent, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { inferContextFileKind } from "./client-context.a-model.js";
import type {
  ClientContextAuthor,
  ClientContextFile,
  ClientContextLabels,
  ClientContextReport,
} from "./client-context.types.js";
import { clientContextPrimaryBtnClass } from "./client-context.variants.js";

export const AuthorAvatarChip = ({ initials, name }: { initials?: string; name?: string }) => (
  <span
    aria-hidden="true"
    className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary font-mono text-[10px] font-semibold text-foreground"
  >
    {initials ?? (name?.trim().charAt(0).toUpperCase() || "U")}
  </span>
);

const MentionSuggestionMenu = ({
  reports,
  labels,
  onPick,
}: {
  reports: readonly ClientContextReport[];
  labels: ClientContextLabels;
  onPick: (title: string) => void;
}) => (
  <div
    role="menu"
    aria-label={labels.mentionMenuLabel}
    className="absolute bottom-full left-0 z-(--ui-z-popover) mb-1.5 w-60 rounded-xl bg-popover p-1 shadow-[0_0_0_0.5px_var(--ui-border),0_8px_20px_-6px_rgba(0,0,0,0.12)]"
  >
    {reports.map((report) => (
      <button
        key={report.id}
        type="button"
        role="menuitem"
        onClick={() => onPick(report.title)}
        className="box-border flex w-full cursor-pointer appearance-none items-center gap-2 rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left text-xs text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        <FileText className="size-3.5 shrink-0 text-info" aria-hidden="true" />
        <span className="truncate font-medium">{report.title}</span>
      </button>
    ))}
  </div>
);

const AttachedFilesStrip = ({
  files,
  removeLabel,
  onRemove,
}: {
  files: readonly ClientContextFile[];
  removeLabel: string;
  onRemove: (fileId: string) => void;
}) => {
  if (files.length === 0) return null;
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {files.map((file) => (
        <span
          key={file.id}
          className="inline-flex items-center gap-1 rounded-md bg-secondary/70 px-2 py-0.5 text-[11px] font-medium text-foreground"
        >
          <span className="max-w-[160px] truncate">{file.name}</span>
          <button
            type="button"
            aria-label={`${removeLabel} ${file.name}`}
            onClick={() => onRemove(file.id)}
            className="inline-flex size-3.5 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground hover:text-foreground"
          >
            <X className="size-2.5" aria-hidden="true" />
          </button>
        </span>
      ))}
    </div>
  );
};

const FileAttachControl = ({
  label,
  onPickFiles,
}: {
  label: string;
  onPickFiles: (files: readonly ClientContextFile[]) => void;
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const seqRef = useRef(0);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(event.target.files ?? []);
    if (list.length === 0) return;
    onPickFiles(
      list.map((file) => {
        seqRef.current += 1;
        return {
          id: `attach-${seqRef.current}`,
          name: file.name,
          kind: inferContextFileKind(file.name),
        };
      }),
    );
    event.target.value = "";
  };

  return (
    <div className="flex items-center gap-1">
      <input
        ref={inputRef}
        type="file"
        multiple
        onChange={handleFileChange}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />
      <button
        type="button"
        aria-label={label}
        onClick={() => inputRef.current?.click()}
        className="box-border inline-flex size-6.5 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        <Paperclip className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
};

const ComposerFooterBar = ({
  canSubmit,
  labels,
  onPickFiles,
  onSubmit,
}: {
  canSubmit: boolean;
  labels: ClientContextLabels;
  onPickFiles: (files: readonly ClientContextFile[]) => void;
  onSubmit: () => void;
}) => (
  <div className="mt-2 flex items-center justify-between gap-2">
    <FileAttachControl label={labels.attachFileLabel} onPickFiles={onPickFiles} />
    <div className="flex items-center gap-2">
      <span className="hidden items-center gap-1 text-[10.5px] text-muted-foreground @[520px]:inline-flex">
        <kbd className="rounded bg-secondary px-1 py-0.5 font-mono text-[10px]">⌘</kbd>
        <kbd className="rounded bg-secondary px-1 py-0.5 font-mono text-[10px]">Enter</kbd>
      </span>
      <button
        type="button"
        disabled={!canSubmit}
        onClick={onSubmit}
        className={clientContextPrimaryBtnClass}
      >
        {labels.addContextAction}
      </button>
    </div>
  </div>
);

export interface ClientContextComposerProps {
  me: ClientContextAuthor;
  draft: string;
  attachedFiles: readonly ClientContextFile[];
  reports: readonly ClientContextReport[];
  labels: ClientContextLabels;
  onDraftChange: (next: string) => void;
  onAttachFiles: (files: readonly ClientContextFile[]) => void;
  onRemoveAttachedFile: (fileId: string) => void;
  onSubmit: () => void;
}

const buildComposerKeyHandler =
  (
    mentionActive: boolean,
    canSubmit: boolean,
    firstReportTitle: string | undefined,
    insertMention: (title: string) => void,
    onSubmit: () => void,
  ) =>
  (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (mentionActive && firstReportTitle && (event.key === "Enter" || event.key === "Tab")) {
      event.preventDefault();
      insertMention(firstReportTitle);
      return;
    }
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter" && canSubmit) {
      event.preventDefault();
      onSubmit();
    }
  };

const applyReportMention = (draft: string, title: string) =>
  `${draft.endsWith("@") ? draft.slice(0, -1) : draft}@${title} `;

export const ClientContextComposer = (props: ClientContextComposerProps) => {
  const mentionActive = props.draft.endsWith("@") && props.reports.length > 0;
  const canSubmit = props.draft.trim().length > 0 || props.attachedFiles.length > 0;
  const insertMention = (title: string) =>
    props.onDraftChange(applyReportMention(props.draft, title));
  const handleKeyDown = buildComposerKeyHandler(
    mentionActive,
    canSubmit,
    props.reports[0]?.title,
    insertMention,
    props.onSubmit,
  );

  return (
    <div className="flex items-start gap-2.5 px-4 pt-3 pb-3">
      <div className="pt-1.5">
        <AuthorAvatarChip initials={props.me.initials} name={props.me.name} />
      </div>
      <div className="relative flex min-w-0 flex-1 flex-col rounded-xl bg-card p-2.5 shadow-[0_0_0_0.5px_var(--ui-border)] focus-within:shadow-[0_0_0_1px_var(--ui-signal)]">
        {mentionActive && (
          <MentionSuggestionMenu
            reports={props.reports}
            labels={props.labels}
            onPick={insertMention}
          />
        )}
        <textarea
          rows={2}
          aria-label={props.labels.composerLabel}
          placeholder={props.labels.composerPlaceholder}
          value={props.draft}
          onChange={(event) => props.onDraftChange(event.target.value)}
          onKeyDown={handleKeyDown}
          className="box-border w-full resize-none border-0 bg-transparent p-0 text-[13px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground"
        />
        <AttachedFilesStrip
          files={props.attachedFiles}
          removeLabel={props.labels.removeEntryLabel}
          onRemove={props.onRemoveAttachedFile}
        />
        <ComposerFooterBar
          canSubmit={canSubmit}
          labels={props.labels}
          onPickFiles={props.onAttachFiles}
          onSubmit={props.onSubmit}
        />
      </div>
    </div>
  );
};
