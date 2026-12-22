"use client";

/**
 * AgentRunScreen 右侧可审阅/编辑草稿交付区部件。
 */
import { cn } from "@matt-ui/utils";
import { Check, Copy, Eye, FileText, Pencil, RotateCcw } from "lucide-react";
import { splitDraftParagraphs } from "./agent-run-screen.a-model.js";
import type { AgentRunDraft, AgentRunDraftMode, AgentRunLabels } from "./agent-run-screen.types.js";
import {
  runPrimaryButtonClass,
  runScrollAreaClass,
  runSecondaryButtonClass,
} from "./agent-run-screen.variants.js";

const DraftModeToggle = ({
  mode,
  labels,
  onChange,
}: {
  mode: AgentRunDraftMode;
  labels: AgentRunLabels;
  onChange: (next: AgentRunDraftMode) => void;
}) => (
  <fieldset className="m-0 inline-flex items-center gap-0.5 rounded-lg border border-border bg-muted p-0.5">
    <legend className="sr-only">{labels.draftModeGroupLabel}</legend>
    <button
      type="button"
      aria-pressed={mode === "review"}
      onClick={() => onChange("review")}
      className={cn(
        "box-border inline-flex h-6 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 px-2 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
        mode === "review"
          ? "bg-card text-foreground shadow-2xs"
          : "bg-transparent text-muted-foreground hover:text-foreground",
      )}
    >
      <Eye className="size-3" aria-hidden="true" />
      <span>{labels.reviewModeLabel}</span>
    </button>
    <button
      type="button"
      aria-pressed={mode === "edit"}
      onClick={() => onChange("edit")}
      className={cn(
        "box-border inline-flex h-6 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 px-2 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
        mode === "edit"
          ? "bg-card text-foreground shadow-2xs"
          : "bg-transparent text-muted-foreground hover:text-foreground",
      )}
    >
      <Pencil className="size-3" aria-hidden="true" />
      <span>{labels.editModeLabel}</span>
    </button>
  </fieldset>
);

const DraftReviewContent = ({
  content,
  highlights,
}: {
  content: string;
  highlights?: readonly string[];
}) => {
  const blocks = splitDraftParagraphs(content);
  return (
    <div className="space-y-3">
      {highlights && highlights.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {highlights.map((item) => (
            <span
              key={item}
              className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground"
            >
              {item}
            </span>
          ))}
        </div>
      )}
      <div className="space-y-2.5 rounded-xl border border-border bg-card p-3.5 text-[13px] leading-relaxed text-foreground">
        {blocks.map((block, index) => (
          <p key={`${index}-${block.slice(0, 16)}`} className="m-0 whitespace-pre-line">
            {block}
          </p>
        ))}
      </div>
    </div>
  );
};

export interface RunDraftPaneProps {
  draft: AgentRunDraft;
  content: string;
  mode: AgentRunDraftMode;
  modified: boolean;
  accepted: boolean;
  copied: boolean;
  panelAriaLabel: string;
  labels: AgentRunLabels;
  onModeChange: (mode: AgentRunDraftMode) => void;
  onContentChange: (next: string) => void;
  onReset: () => void;
  onCopy: () => void;
  onAccept: () => void;
}

const RunDraftHeader = (p: {
  draft: AgentRunDraft;
  mode: AgentRunDraftMode;
  modified: boolean;
  accepted: boolean;
  labels: AgentRunLabels;
  onModeChange: (mode: AgentRunDraftMode) => void;
}) => (
  <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-3.5 py-2.5">
    <div className="min-w-0 space-y-0.5">
      <div className="flex items-center gap-1.5">
        <FileText className="size-3.5 shrink-0 text-info" aria-hidden="true" />
        <h3 className="m-0 truncate text-xs font-semibold text-foreground">{p.draft.title}</h3>
      </div>
      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
        {p.draft.formatLabel && <span className="font-mono">{p.draft.formatLabel}</span>}
        {p.draft.versionLabel && <span className="font-mono">· {p.draft.versionLabel}</span>}
        {p.modified && (
          <span className="rounded-full bg-warning/14 px-1.5 py-0.5 font-medium text-warning">
            {p.labels.modifiedBadgeLabel}
          </span>
        )}
        {p.accepted && (
          <span className="rounded-full bg-success/12 px-1.5 py-0.5 font-medium text-success">
            {p.labels.acceptedDraftLabel}
          </span>
        )}
      </div>
    </div>
    <DraftModeToggle mode={p.mode} labels={p.labels} onChange={p.onModeChange} />
  </div>
);

const RunDraftFooter = (p: {
  modified: boolean;
  copied: boolean;
  accepted: boolean;
  labels: AgentRunLabels;
  onReset: () => void;
  onCopy: () => void;
  onAccept: () => void;
}) => (
  <div className="flex shrink-0 items-center justify-between gap-2 border-t border-border bg-card px-3.5 py-2.5">
    <div>
      {p.modified && (
        <button type="button" onClick={p.onReset} className={runSecondaryButtonClass}>
          <RotateCcw className="size-3.5" aria-hidden="true" />
          <span>{p.labels.resetDraftAction}</span>
        </button>
      )}
    </div>
    <div className="flex items-center gap-2">
      <button type="button" onClick={p.onCopy} className={runSecondaryButtonClass}>
        {p.copied ? (
          <Check className="size-3.5 text-success" aria-hidden="true" />
        ) : (
          <Copy className="size-3.5" aria-hidden="true" />
        )}
        <span>{p.copied ? p.labels.copiedDraftLabel : p.labels.copyDraftAction}</span>
      </button>
      <button type="button" onClick={p.onAccept} className={runPrimaryButtonClass}>
        <Check className="size-3.5" aria-hidden="true" />
        <span>{p.accepted ? p.labels.acceptedDraftLabel : p.labels.acceptDraftAction}</span>
      </button>
    </div>
  </div>
);

export const RunDraftPane = (p: RunDraftPaneProps) => (
  <aside
    aria-label={p.panelAriaLabel}
    data-slot="agent-run-draft"
    className="box-border flex w-full shrink-0 flex-col overflow-hidden border-t border-border bg-background/50 @[920px]:w-96 @[920px]:border-t-0 @[920px]:border-l"
  >
    <RunDraftHeader
      draft={p.draft}
      mode={p.mode}
      modified={p.modified}
      accepted={p.accepted}
      labels={p.labels}
      onModeChange={p.onModeChange}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(runScrollAreaClass, "p-3.5")}
    >
      {p.mode === "review" ? (
        <DraftReviewContent content={p.content} highlights={p.draft.highlights} />
      ) : (
        <textarea
          value={p.content}
          onChange={(event) => p.onContentChange(event.target.value)}
          aria-label={p.labels.draftEditorAriaLabel}
          className="box-border min-h-[360px] w-full resize-y rounded-xl border border-border bg-card p-3 font-mono text-xs leading-relaxed text-foreground outline-none focus:border-ring/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        />
      )}
    </div>
    <RunDraftFooter
      modified={p.modified}
      copied={p.copied}
      accepted={p.accepted}
      labels={p.labels}
      onReset={p.onReset}
      onCopy={p.onCopy}
      onAccept={p.onAccept}
    />
  </aside>
);
