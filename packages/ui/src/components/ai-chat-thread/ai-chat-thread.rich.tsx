"use client";

/**
 * AiChatThread 的富媒体子部件：
 * 合并式轻声过程披露、交互式来源核验条、极简对比表、交付物手账卡与轮次刻度轨。
 */
import { cn } from "@matt-ui/utils";
import { ChevronDown, ExternalLink, FileText, Globe } from "lucide-react";
import { useState } from "react";
import { ThinkingOrb } from "../thinking-orb/index.js";
import type {
  AiChatAttachment,
  AiChatCitation,
  AiChatTable,
  AiChatThinking,
  AiChatThreadLabels,
  AiChatWebSearch,
} from "./ai-chat-thread.types.js";

const FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const ChatDivider = ({ label }: { label: string }) => (
  <div className="my-1 flex items-center gap-3 text-[11px] text-muted-foreground">
    <span aria-hidden="true" className="h-px flex-1 bg-border/75 dark:bg-white/[0.08]" />
    <span className="shrink-0">{label}</span>
    <span aria-hidden="true" className="h-px flex-1 bg-border/75 dark:bg-white/[0.08]" />
  </div>
);

const buildProcessSummary = (
  labels: AiChatThreadLabels,
  thinking?: AiChatThinking,
  webSearch?: AiChatWebSearch,
  streaming?: boolean,
) => {
  if (streaming) return labels.processing;
  const parts: string[] = [];
  if (thinking) parts.push(labels.thought(thinking.duration));
  if (webSearch) parts.push(labels.sources(webSearch.resultsCount));
  return parts.join(" · ");
};

const ProcessTimelineBody = ({
  labels,
  thinking,
  webSearch,
}: {
  labels: AiChatThreadLabels;
  thinking?: AiChatThinking;
  webSearch?: AiChatWebSearch;
}) => (
  <div className="mt-2 ml-[8.5px] flex flex-col gap-2.5 border-l border-solid border-border/80 pl-4 dark:border-white/10">
    {thinking?.steps.map((step) => (
      <div key={step.title} className="flex flex-col gap-0.5">
        <span className="text-xs font-medium text-foreground/80">{step.title}</span>
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">{step.detail}</p>
      </div>
    ))}
    {webSearch && (
      <div
        data-slot="ai-chat-web-search"
        className="inline-flex w-fit items-center gap-1.5 rounded-md bg-muted/65 px-2 py-1 text-[11px] text-muted-foreground dark:bg-white/[0.05]"
      >
        <Globe aria-hidden="true" className="size-3 shrink-0" />
        <span>{labels.searched(webSearch.query)}</span>
        <span className="font-mono tabular-nums">· {webSearch.duration}</span>
      </div>
    )}
  </div>
);

const ProcessOrb = ({ streaming }: { streaming: boolean }) => (
  <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center">
    <ThinkingOrb
      size={18}
      variant="minimal"
      state={streaming ? "working" : "breathing"}
      speed={streaming ? 1.15 : 0.45}
      paused={!streaming}
    />
  </span>
);

export const ChatProcessDisclosure = ({
  labels,
  thinking,
  webSearch,
  streaming,
}: {
  labels: AiChatThreadLabels;
  thinking?: AiChatThinking;
  webSearch?: AiChatWebSearch;
  streaming?: boolean;
}) => {
  const [open, setOpen] = useState(thinking?.defaultOpen ?? false);
  const summary = buildProcessSummary(labels, thinking, webSearch, streaming);
  const hasDetails = Boolean(thinking?.steps.length || webSearch);

  return (
    <div data-slot="ai-chat-thinking" className="mb-2.5 flex flex-col">
      <button
        type="button"
        aria-expanded={open}
        disabled={!hasDetails}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-md border-0 bg-transparent px-0 py-0.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground disabled:cursor-default",
          FOCUS_RING,
        )}
      >
        <ProcessOrb streaming={Boolean(streaming)} />
        <span>{summary}</span>
        {hasDetails && (
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "size-3.5 transition-transform duration-(--ui-duration-normal)",
              open && "rotate-180",
            )}
          />
        )}
      </button>
      {open && hasDetails && (
        <ProcessTimelineBody labels={labels} thinking={thinking} webSearch={webSearch} />
      )}
    </div>
  );
};

export const ChatAttachmentCard = ({ attachment }: { attachment: AiChatAttachment }) => (
  <div className="mt-3.5 flex items-center justify-between gap-3 rounded-xl border border-solid border-border/85 bg-muted/35 px-3.5 py-2.5 transition-colors hover:bg-muted/55 dark:border-white/10 dark:bg-white/[0.03]">
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-solid border-border/80 bg-background text-foreground/75 dark:border-white/10 dark:bg-white/[0.06]">
        <FileText aria-hidden="true" className="size-3.5" />
      </span>
      <div className="min-w-0">
        <div className="truncate text-[13px] font-medium text-foreground">{attachment.title}</div>
        <div className="truncate text-[11.5px] text-muted-foreground">{attachment.subtitle}</div>
      </div>
    </div>
    {attachment.meta && (
      <span className="shrink-0 rounded-full bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground ring-1 ring-inset ring-border/80 dark:bg-white/[0.06] dark:ring-white/10">
        {attachment.meta}
      </span>
    )}
  </div>
);

const toSafeExternalUrl = (raw?: string): string | undefined => {
  if (!raw) return undefined;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : undefined;
  } catch {
    return undefined;
  }
};

const CitationPill = ({
  item,
  active,
  onToggle,
}: {
  item: AiChatCitation;
  active: boolean;
  onToggle: () => void;
}) => {
  const safeHref = toSafeExternalUrl(item.href);
  const pillCls = cn(
    "inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-full border border-solid pr-2.5 pl-1 text-[11px] font-medium transition-colors duration-(--ui-duration-fast)",
    FOCUS_RING,
    active
      ? "border-foreground/25 bg-secondary text-foreground dark:border-white/22 dark:bg-white/12"
      : "border-border/80 bg-muted/50 text-muted-foreground hover:border-foreground/20 hover:text-foreground dark:border-white/10 dark:bg-white/[0.04]",
  );
  const inner = (
    <>
      <span
        aria-hidden="true"
        className="inline-flex size-4 items-center justify-center rounded-full bg-background text-[10px] font-semibold text-foreground/75 dark:bg-white/10"
      >
        {item.monogram}
      </span>
      <span>{item.label}</span>
    </>
  );

  if (item.snippet) {
    return (
      <button type="button" aria-pressed={active} onClick={onToggle} className={pillCls}>
        {inner}
      </button>
    );
  }
  return safeHref ? (
    <a href={safeHref} target="_blank" rel="noopener noreferrer" className={pillCls}>
      {inner}
    </a>
  ) : (
    <span className={pillCls}>{inner}</span>
  );
};

export const ChatCitationsRow = ({
  citations,
  labels,
}: {
  citations: AiChatCitation[];
  labels: AiChatThreadLabels;
}) => {
  const [activeLabel, setActiveLabel] = useState<string | null>(null);
  const activeItem = citations.find((c) => c.label === activeLabel && c.snippet);
  const activeHref = toSafeExternalUrl(activeItem?.href);

  return (
    <div className="mt-3 flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-0.5 text-[11px] text-muted-foreground">{labels.citations}</span>
        {citations.map((item) => (
          <CitationPill
            key={item.label}
            item={item}
            active={activeLabel === item.label}
            onToggle={() => setActiveLabel((prev) => (prev === item.label ? null : item.label))}
          />
        ))}
      </div>
      {activeItem && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-solid border-border/80 bg-muted/40 px-3 py-2 text-xs leading-relaxed text-muted-foreground dark:border-white/10 dark:bg-white/[0.04]">
          <p className="m-0">
            <span className="mr-1.5 font-medium text-foreground">{activeItem.label}</span>
            {activeItem.snippet}
          </p>
          {activeHref && (
            <a
              href={activeHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={labels.openSource(activeItem.label)}
              className="mt-0.5 shrink-0 text-muted-foreground hover:text-foreground"
            >
              <ExternalLink aria-hidden="true" className="size-3.5" />
            </a>
          )}
        </div>
      )}
    </div>
  );
};

export const ChatComparisonTable = ({
  table,
  cornerLabel,
}: {
  table: AiChatTable;
  cornerLabel: string;
}) => (
  <div className="mt-3.5 overflow-hidden rounded-xl border border-solid border-border/85 bg-muted/20 dark:border-white/10 dark:bg-white/[0.02]">
    <table className="w-full border-collapse text-left text-xs">
      <thead>
        <tr className="border-b border-solid border-border/80 bg-muted/45 dark:border-white/10 dark:bg-white/[0.03]">
          {table.headers.map((header, idx) => (
            <th key={idx} scope="col" className="px-3.5 py-2.5 font-medium text-muted-foreground">
              {header || <span className="sr-only">{cornerLabel}</span>}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.rows.map((row, rIdx) => (
          <tr
            key={rIdx}
            className="border-b border-solid border-border/65 last:border-b-0 dark:border-white/[0.07]"
          >
            {row.map((cell, cIdx) => (
              <td
                key={cIdx}
                className={cn(
                  "px-3.5 py-2.5 leading-relaxed",
                  cIdx === 0
                    ? "font-medium whitespace-nowrap text-foreground"
                    : "text-foreground/85",
                )}
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const ChatCheckpointsRail = ({
  count,
  activeIndex,
}: {
  count: number;
  activeIndex: number;
}) => {
  if (count <= 1) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 flex-col items-end gap-1.5 sm:flex"
    >
      {Array.from({ length: count }, (_, idx) => (
        <span
          key={idx}
          className={cn(
            "h-[2px] rounded-full transition-all",
            idx === activeIndex ? "w-3.5 bg-foreground" : "w-2 bg-foreground/20 dark:bg-white/20",
          )}
        />
      ))}
    </div>
  );
};
