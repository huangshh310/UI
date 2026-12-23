"use client";

/**
 * AgentChatRailScreen 右侧检索发现与来源摘录面板。
 */
import { cn } from "@matt-ui/utils";
import { ExternalLink, FileText, Globe, ShieldAlert, X } from "lucide-react";
import { formatRailNumber, isSafeRailHref } from "./agent-chat-rail-screen.a-model.js";
import type {
  AgentChatRailFinding,
  AgentChatRailLabels,
  AgentChatRailSource,
} from "./agent-chat-rail-screen.types.js";
import {
  agentChatRailBadgeVariants,
  agentChatRailPaneVariants,
  railCompactButtonClass,
  railHairlineCardClass,
  railScrollContainerClass,
} from "./agent-chat-rail-screen.variants.js";

const RailSourceLink = ({
  source,
  labels,
  onOpenLink,
}: {
  source: AgentChatRailSource;
  labels: AgentChatRailLabels;
  onOpenLink?: (sourceId: string, href: string) => void;
}) => {
  if (!source.href) return null;
  if (isSafeRailHref(source.href)) {
    const safeHref = source.href;
    return (
      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => onOpenLink?.(source.id, safeHref)}
        className="inline-flex items-center gap-1 text-[11.5px] font-medium text-signal underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span>{labels.openExternalSource}</span>
        <ExternalLink className="size-3" aria-hidden="true" />
      </a>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[11px] text-warning">
      <ShieldAlert className="size-3" aria-hidden="true" />
      <span>{labels.blockedLinkNotice}</span>
    </span>
  );
};

const RailSourceDetailCard = (p: {
  source: AgentChatRailSource;
  labels: AgentChatRailLabels;
  formatValue?: (value: number) => string;
  onOpenLink?: (sourceId: string, href: string) => void;
}) => (
  <section
    data-slot="agent-chat-rail-excerpt"
    className="space-y-2 rounded-xl bg-secondary/40 p-3 shadow-[0_0_0_0.5px_var(--ui-border)]"
  >
    <div className="flex items-center justify-between gap-2">
      <span className="text-[11px] font-medium text-muted-foreground">
        {p.labels.excerptHeading}
      </span>
      {p.source.relevanceScore !== undefined && (
        <span className={agentChatRailBadgeVariants({ tone: "success" })}>
          {p.labels.relevanceLabel(formatRailNumber(p.source.relevanceScore, p.formatValue))}
        </span>
      )}
    </div>
    <p className="m-0 text-[12px] font-medium text-foreground">
      [{p.source.index}] {p.source.title}
    </p>
    <blockquote className="m-0 border-l-2 border-signal pl-2.5 text-[11.5px] leading-relaxed text-muted-foreground">
      {p.source.excerpt}
    </blockquote>
    {p.source.highlights && p.source.highlights.length > 0 && (
      <div className="flex flex-wrap gap-1">
        {p.source.highlights.map((tag) => (
          <span key={tag} className={agentChatRailBadgeVariants({ tone: "neutral" })}>
            {tag}
          </span>
        ))}
      </div>
    )}
    <RailSourceLink source={p.source} labels={p.labels} onOpenLink={p.onOpenLink} />
  </section>
);

const RailFindingCard = ({
  finding,
  onSelectSource,
}: {
  finding: AgentChatRailFinding;
  onSelectSource: (sourceId: string) => void;
}) => {
  const inner = (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-medium text-foreground">{finding.title}</span>
        {finding.tag && (
          <span className={agentChatRailBadgeVariants({ tone: finding.tone ?? "neutral" })}>
            {finding.tag}
          </span>
        )}
      </div>
      <p className="m-0 mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
        {finding.summary}
      </p>
    </>
  );

  if (finding.sourceId) {
    const linkedId = finding.sourceId;
    return (
      <button
        type="button"
        onClick={() => onSelectSource(linkedId)}
        className={cn(
          railHairlineCardClass,
          "box-border block w-full cursor-pointer appearance-none border-0 p-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
        )}
      >
        {inner}
      </button>
    );
  }
  return <div className={cn(railHairlineCardClass, "p-2.5")}>{inner}</div>;
};

const RailSourceButton = ({
  source,
  selected,
  onSelect,
}: {
  source: AgentChatRailSource;
  selected: boolean;
  onSelect: (sourceId: string) => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={() => onSelect(source.id)}
    className={cn(
      "box-border flex w-full cursor-pointer appearance-none flex-col gap-1 rounded-xl border-0 p-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
      selected
        ? "bg-secondary/75 shadow-[0_0_0_0.5px_var(--ui-signal)]"
        : "bg-card shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/40",
    )}
  >
    <span className="flex w-full items-center justify-between gap-2">
      <span className="truncate text-[12px] font-medium text-foreground">
        <span className="mr-1 font-mono text-[11px] text-signal">[{source.index}]</span>
        {source.title}
      </span>
    </span>
    <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
      <Globe className="size-3 shrink-0" aria-hidden="true" />
      <span className="truncate">{source.domain}</span>
      {source.publishedAt && (
        <span className="ml-auto shrink-0 font-mono text-[10.5px]">{source.publishedAt}</span>
      )}
    </span>
  </button>
);

const RailFindingsHeader = ({
  labels,
  sourceCount,
  onClose,
}: {
  labels: AgentChatRailLabels;
  sourceCount: number;
  onClose: () => void;
}) => (
  <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-background/60 px-2.5">
    <div className="flex min-w-0 items-center gap-1">
      <span className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.03)]">
        <FileText className="size-3 text-signal" aria-hidden="true" />
        <span className="truncate">{labels.findingsHeading}</span>
      </span>
      <span className="inline-flex h-7 items-center px-2 text-[11.5px] text-muted-foreground">
        {labels.sourcesHeading} ({sourceCount})
      </span>
    </div>
    <button
      type="button"
      aria-label={labels.closeFindingsLabel}
      onClick={onClose}
      className={railCompactButtonClass}
    >
      <X className="size-3.5" aria-hidden="true" />
    </button>
  </div>
);

export interface RailFindingsPanelProps {
  findings: readonly AgentChatRailFinding[];
  sources: readonly AgentChatRailSource[];
  selectedSourceId: string;
  panelAriaLabel: string;
  labels: AgentChatRailLabels;
  formatValue?: (value: number) => string;
  onSelectSource: (sourceId: string) => void;
  onOpenSourceLink?: (sourceId: string, href: string) => void;
  onClose: () => void;
}

const RailSourcesListSection = ({
  sources,
  activeSourceId,
  labels,
  formatValue,
  onSelectSource,
}: {
  sources: readonly AgentChatRailSource[];
  activeSourceId?: string;
  labels: AgentChatRailLabels;
  formatValue?: (value: number) => string;
  onSelectSource: (sourceId: string) => void;
}) => {
  if (sources.length === 0) return null;
  return (
    <div className="space-y-2">
      <p className="m-0 text-[11px] font-medium text-muted-foreground">
        {labels.sourcesHeading} ({formatRailNumber(sources.length, formatValue)})
      </p>
      <div className="space-y-1.5">
        {sources.map((source) => (
          <RailSourceButton
            key={source.id}
            source={source}
            selected={activeSourceId === source.id}
            onSelect={onSelectSource}
          />
        ))}
      </div>
    </div>
  );
};

export const RailFindingsPanel = (p: RailFindingsPanelProps) => {
  const activeSource = p.sources.find((item) => item.id === p.selectedSourceId) ?? p.sources[0];

  return (
    <aside
      aria-label={p.panelAriaLabel}
      data-slot="agent-chat-rail-findings"
      className={agentChatRailPaneVariants({ pane: "findings" })}
    >
      <RailFindingsHeader labels={p.labels} sourceCount={p.sources.length} onClose={p.onClose} />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={cn(railScrollContainerClass, "space-y-3.5 bg-card p-3.5")}
      >
        {p.findings.length > 0 && (
          <div className="space-y-2">
            {p.findings.map((finding) => (
              <RailFindingCard
                key={finding.id}
                finding={finding}
                onSelectSource={p.onSelectSource}
              />
            ))}
          </div>
        )}
        <RailSourcesListSection
          sources={p.sources}
          activeSourceId={activeSource?.id}
          labels={p.labels}
          formatValue={p.formatValue}
          onSelectSource={p.onSelectSource}
        />
        {activeSource && (
          <RailSourceDetailCard
            source={activeSource}
            labels={p.labels}
            formatValue={p.formatValue}
            onOpenLink={p.onOpenSourceLink}
          />
        )}
      </div>
    </aside>
  );
};
