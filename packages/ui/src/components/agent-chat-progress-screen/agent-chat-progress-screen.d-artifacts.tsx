"use client";

/**
 * AgentChatProgressScreen 右侧产物输出列表、预览卡与分类上下文来源芯片组。
 */
import { cn } from "@matt-ui/utils";
import {
  Blocks,
  ExternalLink,
  FileCode2,
  FileText,
  Globe,
  ShieldAlert,
  Wrench,
} from "lucide-react";
import {
  formatProgressNumber,
  groupProgressContextSources,
  isSafeProgressHref,
  resolveContextCategoryLabel,
} from "./agent-chat-progress-screen.a-model.js";
import type {
  AgentChatProgressArtifact,
  AgentChatProgressContextCategory,
  AgentChatProgressContextSource,
  AgentChatProgressLabels,
} from "./agent-chat-progress-screen.types.js";
import { agentChatProgressContextChipVariants } from "./agent-chat-progress-screen.variants.js";

const ContextCategoryIcon = ({ category }: { category: AgentChatProgressContextCategory }) => {
  if (category === "file") return <FileText className="size-3 shrink-0" aria-hidden="true" />;
  if (category === "app") return <Blocks className="size-3 shrink-0" aria-hidden="true" />;
  if (category === "web") return <Globe className="size-3 shrink-0" aria-hidden="true" />;
  return <Wrench className="size-3 shrink-0" aria-hidden="true" />;
};

const ProgressArtifactPreview = ({
  artifact,
  labels,
  onOpenLink,
}: {
  artifact: AgentChatProgressArtifact;
  labels: AgentChatProgressLabels;
  onOpenLink?: (artifactId: string, href: string) => void;
}) => {
  const safeHref = isSafeProgressHref(artifact.href) ? artifact.href : undefined;

  return (
    <div
      data-slot="agent-chat-progress-artifact-preview"
      className="space-y-2 rounded-xl border border-border bg-card p-3"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-foreground">
          {labels.artifactPreviewHeading}
        </span>
        <span className="rounded-full bg-secondary px-2 py-0.5 font-mono text-[10px] text-foreground">
          {artifact.kind}
        </span>
      </div>
      <p className="m-0 text-xs font-medium text-foreground">{artifact.title}</p>
      {artifact.previewText && (
        <pre className="m-0 overflow-x-auto rounded-lg bg-muted p-2 font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-foreground">
          {artifact.previewText}
        </pre>
      )}
      {artifact.href &&
        (safeHref ? (
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onOpenLink?.(artifact.id, safeHref)}
            className="inline-flex items-center gap-1 text-xs font-medium text-info underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span>{labels.openArtifactLink}</span>
            <ExternalLink className="size-3" aria-hidden="true" />
          </a>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] text-warning">
            <ShieldAlert className="size-3" aria-hidden="true" />
            <span>{labels.blockedLinkNotice}</span>
          </span>
        ))}
    </div>
  );
};

export interface ProgressArtifactListProps {
  artifacts: readonly AgentChatProgressArtifact[];
  selectedArtifactId: string;
  labels: AgentChatProgressLabels;
  formatValue?: (value: number) => string;
  onSelectArtifact: (artifactId: string) => void;
  onOpenArtifactLink?: (artifactId: string, href: string) => void;
}

const ProgressArtifactRow = (p: {
  artifact: AgentChatProgressArtifact;
  selected: boolean;
  labels: AgentChatProgressLabels;
  onSelect: (artifactId: string) => void;
}) => {
  const isReady = p.artifact.ready !== false;
  return (
    <li>
      <button
        type="button"
        aria-pressed={p.selected}
        onClick={() => p.onSelect(p.artifact.id)}
        className={cn(
          "box-border flex w-full cursor-pointer appearance-none items-start gap-2.5 rounded-xl border p-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
          p.selected
            ? "border-border bg-secondary/75 ring-1 ring-ring/45"
            : "border-border bg-card hover:bg-accent/50",
        )}
      >
        <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <FileCode2 className="size-3.5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1 space-y-0.5">
          <span className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-medium text-foreground">{p.artifact.title}</span>
            <span
              className={cn(
                "shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium",
                isReady ? "bg-success/12 text-success" : "bg-warning/14 text-warning",
              )}
            >
              {isReady ? p.labels.readyLabel : p.labels.generatingLabel}
            </span>
          </span>
          {p.artifact.summary && (
            <span className="block truncate text-[11px] text-muted-foreground">
              {p.artifact.summary}
            </span>
          )}
          {p.artifact.meta && (
            <span className="block font-mono text-[10px] text-muted-foreground">
              {p.artifact.meta}
            </span>
          )}
        </span>
      </button>
    </li>
  );
};

export const ProgressArtifactList = (p: ProgressArtifactListProps) => {
  if (p.artifacts.length === 0) return null;
  const activeArtifact =
    p.artifacts.find((item) => item.id === p.selectedArtifactId) ?? p.artifacts[0];

  return (
    <section data-slot="agent-chat-progress-artifacts" className="space-y-2">
      <h3 className="m-0 text-[11px] font-semibold text-muted-foreground">
        {p.labels.artifactsHeading} ({formatProgressNumber(p.artifacts.length, p.formatValue)})
      </h3>
      <ul className="m-0 list-none space-y-1.5 p-0">
        {p.artifacts.map((artifact) => (
          <ProgressArtifactRow
            key={artifact.id}
            artifact={artifact}
            selected={activeArtifact?.id === artifact.id}
            labels={p.labels}
            onSelect={p.onSelectArtifact}
          />
        ))}
      </ul>
      {activeArtifact && (
        <ProgressArtifactPreview
          artifact={activeArtifact}
          labels={p.labels}
          onOpenLink={p.onOpenArtifactLink}
        />
      )}
    </section>
  );
};

export interface ProgressContextGroupsProps {
  sources: readonly AgentChatProgressContextSource[];
  selectedContextId: string;
  labels: AgentChatProgressLabels;
  onSelectContextSource: (sourceId: string) => void;
}

export const ProgressContextGroups = ({
  sources,
  selectedContextId,
  labels,
  onSelectContextSource,
}: ProgressContextGroupsProps) => {
  const groups = groupProgressContextSources(sources);
  if (groups.length === 0) return null;

  return (
    <section data-slot="agent-chat-progress-context" className="space-y-2.5">
      <h3 className="m-0 text-[11px] font-semibold text-muted-foreground">
        {labels.contextHeading}
      </h3>
      <div className="space-y-2.5">
        {groups.map(({ category, items }) => (
          <div key={category} className="space-y-1">
            <p className="m-0 text-[11px] font-medium text-muted-foreground">
              {resolveContextCategoryLabel(category, labels)}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {items.map((item) => {
                const selected = item.id === selectedContextId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onSelectContextSource(item.id)}
                    className={agentChatProgressContextChipVariants({ selected })}
                  >
                    {item.icon ?? <ContextCategoryIcon category={item.category} />}
                    <span className="max-w-36 truncate">{item.label}</span>
                    {item.meta && (
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {item.meta}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
