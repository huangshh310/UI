// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AiCitation：现代行内引用角标、来源胶囊条与分层溯源预览卡片。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { ArrowUpRight, BookOpen, FileText, Globe } from "lucide-react";
import { useState } from "react";

export const citationShellVariants = cva("flex w-full flex-col text-card-foreground", {
  variants: {
    variant: {
      card: "gap-4 overflow-hidden rounded-2xl border border-solid border-border/85 bg-card p-5 shadow-[0_12px_34px_-18px_rgba(15,23,42,0.16),0_1px_3px_rgba(15,23,42,0.04)] dark:border-white/10",
      popover:
        "gap-4 overflow-hidden rounded-2xl border border-solid border-border/85 bg-popover/96 p-5 text-popover-foreground shadow-[0_18px_46px_-18px_rgba(15,23,42,0.2)] backdrop-blur-xl dark:border-white/12",
      inline: "gap-3.5 bg-transparent p-0",
    },
  },
  defaultVariants: {
    variant: "card",
  },
});

export const CITATION_DEFAULT_ANSWER =
  "组件平台遵循单交互底座规约，在浅色与深色下自动维持 WCAG AA 对比度，并通过扁平化生成器输出零冗余 Registry 单文件。";

export const CITATION_DEFAULT_SOURCES: AiCitationSource[] = [
  {
    id: "adr",
    index: 1,
    title: "ADR-001 交互底座选型规约",
    domain: "docs/architecture",
    badge: "ADR",
    score: "98% 匹配",
    publishedAt: "2026-11",
    snippet: "一个组件的交互行为只来自一个交互底座；对外统一暴露自有类型接口，保持底层实现可替换。",
  },
  {
    id: "wcag",
    index: 2,
    title: "WCAG 1.4.11 双主题对比度门禁",
    domain: "packages/tokens",
    badge: "SPEC",
    score: "95% 匹配",
    publishedAt: "2026-11",
    snippet: "所有前景与表面对比度不低于 4.5:1，输入框边线与焦点环对背景不低于 3:1。",
  },
  {
    id: "reg",
    index: 3,
    title: "组件 Registry 源码扁平化器",
    domain: "scripts/registry",
    badge: "CODE",
    score: "91% 匹配",
    publishedAt: "2026-11",
    snippet: "兄弟目录导入自动登记为 registryDependencies，使用者单条命令即可拉取完整依赖图。",
  },
];
export type AiCitationVariant = "card" | "popover" | "inline";

export interface AiCitationSource {
  id: string;
  index: number;
  title: string;
  domain: string;
  snippet: string;
  score?: string;
  badge?: string;
  /** 可选原文链接地址 */
  url?: string;
  /** 可选文档更新或发布时间 */
  publishedAt?: string;
}

export interface AiCitationProps {
  /** 视觉布局形态：标准溯源卡（card）、磨砂浮层预览（popover）或极简内联条（inline） */
  variant?: AiCitationVariant;
  /** 可选 AI 回答正文（展示行内角标与下方来源卡片的联动上下文） */
  answer?: string;
  /** 检索到的知识源列表 */
  sources?: AiCitationSource[];
  /** 初始激活的来源 ID */
  defaultActiveId?: string;
  /** 切换来源回调 */
  onSelect?: (source: AiCitationSource) => void;
  /** 自定义类名 */
  className?: string;
}
const CITATION_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

const formatRelevanceLabel = (score?: string) => {
  if (!score) return null;
  const match = score.match(/(\d+)/);
  return match ? `相关度 ${Math.min(100, Number(match[1]))}%` : score;
};

const gridColumnsClass = (count: number) => {
  if (count <= 1) return "grid-cols-1";
  if (count === 2) return "grid-cols-1 sm:grid-cols-2";
  return "grid-cols-1 sm:grid-cols-3";
};

const CitationAnswerBlock = ({
  answer,
  sources,
  activeId,
  onPick,
}: {
  answer: string;
  sources: AiCitationSource[];
  activeId?: string;
  onPick: (src: AiCitationSource) => void;
}) => (
  <p className="m-0 text-sm leading-relaxed text-foreground/95">
    <span>{answer}</span>
    {sources.length > 0 && (
      <span className="ml-1.5 inline-flex flex-wrap items-center gap-1 align-middle">
        {sources.map((src) => {
          const isSelected = src.id === activeId;
          return (
            <button
              key={src.id}
              type="button"
              aria-label={`引用 ${src.index}`}
              aria-pressed={isSelected}
              onClick={() => onPick(src)}
              className={cn(
                "inline-flex size-4.5 -translate-y-0.5 cursor-pointer items-center justify-center rounded-full border border-solid font-mono text-[10px] font-semibold tabular-nums transition-all",
                CITATION_FOCUS_RING,
                isSelected
                  ? "border-foreground bg-foreground text-background shadow-2xs"
                  : "border-border bg-muted/70 text-muted-foreground hover:border-foreground/35 hover:bg-muted hover:text-foreground dark:border-white/15 dark:bg-white/[0.06]",
              )}
            >
              {src.index}
            </button>
          );
        })}
      </span>
    )}
  </p>
);

const CitationSourceCard = ({
  source,
  selected,
  onPick,
}: {
  source: AiCitationSource;
  selected: boolean;
  onPick: (src: AiCitationSource) => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={() => onPick(source)}
    className={cn(
      "group flex min-w-0 cursor-pointer flex-col gap-1.5 rounded-lg border border-solid p-2.5 text-left transition-all",
      CITATION_FOCUS_RING,
      selected
        ? "border-foreground/35 bg-card shadow-xs ring-1 ring-foreground/10 dark:border-white/30 dark:bg-white/[0.07] dark:ring-white/10"
        : "border-border/75 bg-muted/20 hover:border-foreground/25 hover:bg-muted/40 dark:border-white/10 dark:bg-white/[0.02] dark:hover:bg-white/[0.05]",
    )}
  >
    <div className="flex min-w-0 items-center gap-1.5">
      <span
        className={cn(
          "inline-flex size-4 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-semibold tabular-nums transition-colors",
          selected
            ? "bg-foreground text-background"
            : "bg-muted text-muted-foreground group-hover:text-foreground dark:bg-white/10",
        )}
      >
        {source.index}
      </span>
      <span className="truncate font-mono text-[11px] text-muted-foreground">{source.domain}</span>
    </div>
    <span className="line-clamp-2 text-xs font-medium leading-snug text-foreground">
      {source.title}
    </span>
  </button>
);

const CitationSourceStrip = ({
  sources,
  activeId,
  onPick,
}: {
  sources: AiCitationSource[];
  activeId?: string;
  onPick: (src: AiCitationSource) => void;
}) => (
  <div className="flex flex-col gap-2">
    <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
      <BookOpen aria-hidden="true" className="size-3 shrink-0" />
      <span>参考来源</span>
      <span className="font-mono tabular-nums">({sources.length})</span>
    </div>
    <div className={cn("grid gap-2", gridColumnsClass(sources.length))}>
      {sources.map((src) => (
        <CitationSourceCard
          key={src.id}
          source={src}
          selected={src.id === activeId}
          onPick={onPick}
        />
      ))}
    </div>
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

const CitationPreviewHeader = ({ source }: { source: AiCitationSource }) => {
  const relevance = formatRelevanceLabel(source.score);
  const safeUrl = toSafeExternalUrl(source.url);
  const SourceIcon = safeUrl ? Globe : FileText;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-flex size-6 shrink-0 items-center justify-center rounded-md border border-solid border-border/75 bg-card text-muted-foreground dark:border-white/10 dark:bg-white/[0.05]"
        >
          <SourceIcon className="size-3.5" />
        </span>
        <span className="truncate text-xs font-semibold tracking-tight text-foreground">
          {source.title}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        {relevance && (
          <span className="inline-flex items-center rounded-md border border-solid border-success/25 bg-success/12 px-1.5 py-0.5 font-mono text-[11px] font-medium text-success tabular-nums">
            {relevance}
          </span>
        )}
        {safeUrl ? (
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`打开原文 ${source.domain}`}
            className={cn(
              "inline-flex size-6 items-center justify-center rounded-md border border-solid border-border/75 bg-card text-foreground transition-colors duration-(--ui-duration-fast) hover:border-foreground/30 hover:bg-accent dark:border-white/10 dark:bg-white/[0.05]",
              CITATION_FOCUS_RING,
            )}
          >
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </a>
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground/70"
          >
            <ArrowUpRight className="size-3.5" />
          </span>
        )}
      </div>
    </div>
  );
};

const CitationSourcePreview = ({
  source,
  inline,
}: {
  source: AiCitationSource;
  inline: boolean;
}) => (
  <div
    className={cn(
      "flex flex-col gap-2.5 rounded-lg border border-solid p-3.5",
      inline
        ? "border-border bg-card shadow-xs dark:border-white/10"
        : "border-border/80 bg-muted/35 dark:border-white/10 dark:bg-white/[0.03]",
    )}
  >
    <CitationPreviewHeader source={source} />
    <blockquote className="m-0 border-l-2 border-solid border-foreground/20 pl-3 text-[13px] leading-relaxed text-foreground/90 dark:border-white/25">
      “{source.snippet}”
    </blockquote>
    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-muted-foreground tabular-nums">
      <div className="flex min-w-0 items-center gap-1.5">
        <span className="truncate">{source.domain}</span>
        {source.publishedAt && <span className="shrink-0">· 更新于 {source.publishedAt}</span>}
      </div>
      {source.badge && (
        <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground dark:bg-white/[0.06]">
          {source.badge}
        </span>
      )}
    </div>
  </div>
);
const resolveCitationDefaults = (props: AiCitationProps) => {
  const sources = props.sources ?? CITATION_DEFAULT_SOURCES;
  return {
    variant: props.variant ?? "card",
    answer: props.answer ?? CITATION_DEFAULT_ANSWER,
    sources,
    initialId: props.defaultActiveId ?? sources[0]?.id ?? "",
  };
};

export const AiCitation = (props: AiCitationProps) => {
  const cfg = resolveCitationDefaults(props);
  const [activeId, setActiveId] = useState(cfg.initialId);
  const active = cfg.sources.find((s) => s.id === activeId) ?? cfg.sources[0];
  const isInline = cfg.variant === "inline";

  const handlePick = (src: AiCitationSource) => {
    setActiveId(src.id);
    props.onSelect?.(src);
  };

  return (
    <div
      data-slot="ai-citation"
      data-variant={cfg.variant}
      className={cn(citationShellVariants({ variant: cfg.variant }), props.className)}
    >
      {cfg.answer && (
        <CitationAnswerBlock
          answer={cfg.answer}
          sources={cfg.sources}
          activeId={active?.id}
          onPick={handlePick}
        />
      )}
      <CitationSourceStrip sources={cfg.sources} activeId={active?.id} onPick={handlePick} />
      {active && <CitationSourcePreview source={active} inline={isInline} />}
    </div>
  );
};
