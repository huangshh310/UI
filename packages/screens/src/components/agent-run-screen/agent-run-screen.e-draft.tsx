"use client";

/**
 * AgentRunScreen 右侧可审阅/编辑草稿交付区部件。
 */
import { cn } from "@matt-ui/utils";
import { Check, Copy, Eye, FileText, Pencil, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import { splitDraftParagraphs, useRunControlledState } from "./agent-run-screen.a-model.js";
import type {
  AgentRunData,
  AgentRunDraft,
  AgentRunDraftMode,
  AgentRunLabels,
  AgentRunScreenProps,
} from "./agent-run-screen.types.js";
import {
  runHairlineCardClass,
  runPrimaryButtonClass,
  runSecondaryButtonClass,
} from "./agent-run-screen.variants.js";

export const copyRunTextSafely = (text: string) => {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    void navigator.clipboard.writeText(text).catch(() => {});
  }
};

export const useRunToolExpansion = <TSource,>(
  props: AgentRunScreenProps<TSource>,
  model: AgentRunData,
) => {
  const initialExpanded = useMemo(
    () => props.defaultExpandedToolCallIds ?? (model.toolCalls?.[0] ? [model.toolCalls[0].id] : []),
    [props.defaultExpandedToolCallIds, model.toolCalls],
  );
  const [internalExpanded, setInternalExpanded] = useState<readonly string[]>(initialExpanded);
  const expandedIds = props.expandedToolCallIds ?? internalExpanded;

  const toggleToolCall = (toolCallId: string, expanded: boolean) => {
    if (props.expandedToolCallIds === undefined) {
      setInternalExpanded((prev) =>
        expanded ? [...prev, toolCallId] : prev.filter((id) => id !== toolCallId),
      );
    }
    props.onToggleToolCall?.(toolCallId, expanded);
  };
  return { expandedIds, toggleToolCall };
};

export const useRunDraftState = <TSource,>(
  props: AgentRunScreenProps<TSource>,
  model: AgentRunData,
) => {
  const [draftMode, setDraftMode] = useRunControlledState(
    props.draftMode,
    props.defaultDraftMode ?? "review",
    props.onDraftModeChange,
  );
  const [draftContent, setDraftContent] = useRunControlledState(
    props.draftContent,
    props.defaultDraftContent ?? model.draft?.content ?? "",
    props.onDraftChange,
  );
  const [accepted, setAccepted] = useState(Boolean(model.draft?.accepted));
  const [copied, setCopied] = useState(false);
  return {
    draftMode,
    setDraftMode,
    draftContent,
    setDraftContent,
    accepted,
    setAccepted,
    copied,
    setCopied,
  };
};

const DraftModeToggle = ({
  mode,
  labels,
  onChange,
}: {
  mode: AgentRunDraftMode;
  labels: AgentRunLabels;
  onChange: (next: AgentRunDraftMode) => void;
}) => (
  <fieldset className="m-0 inline-flex items-center gap-0.5 rounded-lg border-0 bg-secondary/80 p-0.5">
    <legend className="sr-only">{labels.draftModeGroupLabel}</legend>
    <button
      type="button"
      aria-pressed={mode === "review"}
      onClick={() => onChange("review")}
      className={cn(
        "box-border inline-flex h-6 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 px-2 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
        mode === "review"
          ? "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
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
          ? "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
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
    <div className="space-y-2.5">
      {highlights && highlights.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {highlights.map((item) => (
            <span
              key={item}
              className="rounded-md bg-secondary/75 px-2 py-0.5 text-[10.5px] font-medium text-foreground"
            >
              {item}
            </span>
          ))}
        </div>
      )}
      <div className="space-y-2 text-[12px] leading-relaxed text-foreground">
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
  <div className="flex items-center justify-between gap-2 border-b border-border/60 px-3 py-2.5">
    <div className="min-w-0 space-y-0.5">
      <div className="flex items-center gap-1.5">
        <FileText className="size-3.5 shrink-0 text-signal" aria-hidden="true" />
        <h3 className="m-0 truncate text-[12px] font-semibold text-foreground">{p.draft.title}</h3>
      </div>
      <div className="flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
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
  <div className="flex items-center justify-between gap-2 border-t border-border/60 bg-secondary/25 px-3 py-2">
    <div>
      {p.modified && (
        <button type="button" onClick={p.onReset} className={runSecondaryButtonClass}>
          <RotateCcw className="size-3" aria-hidden="true" />
          <span>{p.labels.resetDraftAction}</span>
        </button>
      )}
    </div>
    <div className="flex items-center gap-1.5">
      <button type="button" onClick={p.onCopy} className={runSecondaryButtonClass}>
        {p.copied ? (
          <Check className="size-3 text-success" aria-hidden="true" />
        ) : (
          <Copy className="size-3" aria-hidden="true" />
        )}
        <span>{p.copied ? p.labels.copiedDraftLabel : p.labels.copyDraftAction}</span>
      </button>
      <button type="button" onClick={p.onAccept} className={runPrimaryButtonClass}>
        <Check className="size-3" aria-hidden="true" />
        <span>{p.accepted ? p.labels.acceptedDraftLabel : p.labels.acceptDraftAction}</span>
      </button>
    </div>
  </div>
);

export const RunDraftPane = (p: RunDraftPaneProps) => (
  <section aria-label={p.panelAriaLabel} data-slot="agent-run-draft" className="space-y-2">
    <h3 className="m-0 text-[11.5px] font-medium text-muted-foreground">草稿交付</h3>
    <div className={runHairlineCardClass}>
      <RunDraftHeader
        draft={p.draft}
        mode={p.mode}
        modified={p.modified}
        accepted={p.accepted}
        labels={p.labels}
        onModeChange={p.onModeChange}
      />
      <div className="p-3">
        {p.mode === "review" ? (
          <DraftReviewContent content={p.content} highlights={p.draft.highlights} />
        ) : (
          <textarea
            value={p.content}
            onChange={(event) => p.onContentChange(event.target.value)}
            aria-label={p.labels.draftEditorAriaLabel}
            className="box-border min-h-[200px] w-full resize-y rounded-lg border-0 bg-secondary/35 p-2.5 font-mono text-[11.5px] leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none focus:shadow-[0_0_0_1px_var(--ui-ring)]"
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
    </div>
  </section>
);
