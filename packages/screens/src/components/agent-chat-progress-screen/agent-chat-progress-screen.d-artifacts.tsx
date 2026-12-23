"use client";

/**
 * AgentChatProgressScreen 右侧产物输出列表、预览卡与分类上下文来源芯片组。
 */
import { cn } from "@matt-ui/utils";
import {
  Blocks,
  ChevronDown,
  ExternalLink,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Globe,
  ShieldAlert,
  Wrench,
} from "lucide-react";
import {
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
  if (category === "file")
    return <FileText className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />;
  if (category === "app")
    return <Blocks className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />;
  if (category === "web")
    return <Globe className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />;
  return <Wrench className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />;
};

const ArtifactKindIcon = ({ kind }: { kind: string }) => {
  const lower = kind.toLowerCase();
  if (lower.includes("csv") || lower.includes("sheet")) {
    return <FileSpreadsheet className="size-3.5 shrink-0 text-success" aria-hidden="true" />;
  }
  if (lower.includes("md") || lower.includes("markdown") || lower.includes("doc")) {
    return <FileText className="size-3.5 shrink-0 text-signal" aria-hidden="true" />;
  }
  return <FileCode2 className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />;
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
      className="space-y-2 rounded-xl bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.03)]"
    >
      <p className="m-0 truncate text-[12.5px] font-semibold text-foreground">{artifact.title}</p>
      {artifact.previewText ? (
        <p className="m-0 line-clamp-3 text-[11px] leading-relaxed whitespace-pre-line text-muted-foreground">
          {artifact.previewText}
        </p>
      ) : (
        artifact.summary && (
          <p className="m-0 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">
            {artifact.summary}
          </p>
        )
      )}
      {artifact.href &&
        (safeHref ? (
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onOpenLink?.(artifact.id, safeHref)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-signal underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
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
  onSelect: (artifactId: string) => void;
}) => (
  <li>
    <button
      type="button"
      aria-pressed={p.selected}
      onClick={() => p.onSelect(p.artifact.id)}
      className={cn(
        "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 px-2 py-1.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
        p.selected ? "bg-secondary/80" : "bg-transparent hover:bg-secondary/45",
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        <ArtifactKindIcon kind={p.artifact.kind} />
        <span className="truncate text-[12px] font-medium text-foreground">{p.artifact.title}</span>
      </span>
      <span className="shrink-0 text-[11px] text-muted-foreground">{p.artifact.kind}</span>
    </button>
  </li>
);

export const ProgressArtifactList = (p: ProgressArtifactListProps) => {
  if (p.artifacts.length === 0) return null;
  const activeArtifact =
    p.artifacts.find((item) => item.id === p.selectedArtifactId) ?? p.artifacts[0];

  return (
    <section data-slot="agent-chat-progress-artifacts" className="space-y-2.5">
      <div className="flex items-center gap-1">
        <h3 className="m-0 text-[12px] font-semibold text-foreground">
          {p.labels.artifactsHeading}
        </h3>
        <ChevronDown className="size-3 text-muted-foreground" aria-hidden="true" />
      </div>
      {activeArtifact && (
        <ProgressArtifactPreview
          artifact={activeArtifact}
          labels={p.labels}
          onOpenLink={p.onOpenArtifactLink}
        />
      )}
      <ul className="m-0 list-none space-y-0.5 p-0">
        {p.artifacts.map((artifact) => (
          <ProgressArtifactRow
            key={artifact.id}
            artifact={artifact}
            selected={activeArtifact?.id === artifact.id}
            onSelect={p.onSelectArtifact}
          />
        ))}
      </ul>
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
    <section data-slot="agent-chat-progress-context" className="space-y-2">
      <div className="flex items-center gap-1">
        <h3 className="m-0 text-[12px] font-semibold text-foreground">{labels.contextHeading}</h3>
        <ChevronDown className="size-3 text-muted-foreground" aria-hidden="true" />
      </div>
      <div className="space-y-2">
        {groups.map(({ category, items }) => (
          <div key={category} className="flex items-start justify-between gap-2">
            <span className="mt-0.5 flex shrink-0 items-center gap-1.5 text-[11.5px] text-muted-foreground">
              <ContextCategoryIcon category={category} />
              <span>{resolveContextCategoryLabel(category, labels)}</span>
            </span>
            <div className="flex flex-wrap justify-end gap-1">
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
                    <span className="max-w-32 truncate">{item.label}</span>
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
