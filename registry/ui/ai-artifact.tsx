// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AiArtifact：智能生成产物独立画布。源码由使用者提供（data，可经 adapter 转换），
 * 支持受控 / 非受控的版本与页签切换、语法高亮源码、实时交互预览与加载 / 空 / 错误状态。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Check, Code2, Copy, Download, Eye, FileCode2 } from "lucide-react";
import { type ComponentProps, type ReactNode, useEffect, useMemo, useRef, useState } from "react";

export const artifactShellVariants = cva(
  "w-full overflow-hidden rounded-[22px] border border-solid",
  {
    variants: {
      obsidian: {
        false:
          "border-border/85 bg-card text-card-foreground shadow-[0_16px_42px_-20px_rgba(15,23,42,0.18),0_1px_3px_rgba(15,23,42,0.05)] dark:border-white/10",
        true: "[color-scheme:dark] border-white/12 bg-zinc-950 text-zinc-100 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]",
      },
    },
    defaultVariants: {
      obsidian: false,
    },
  },
);

export const ARTIFACT_PREVIEW_SURFACE: Record<AiArtifactPreviewSurface, string> = {
  plain: "bg-card",
  grid: "bg-muted/20 bg-[radial-gradient(color-mix(in_srgb,var(--ui-foreground,var(--foreground))_12%,transparent)_1px,transparent_1px)] [background-size:16px_16px] dark:bg-card/50 dark:bg-[radial-gradient(rgba(255,255,255,0.1)_1px,transparent_1px)]",
  obsidian: "bg-zinc-950 text-zinc-100",
};

export const DEFAULT_AI_ARTIFACT_LABELS: AiArtifactLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无产物源码",
  preview: "预览",
  code: "源码",
  copy: "复制",
  copied: "已复制",
  copyCode: "复制源码",
  copiedCode: "已复制源码",
  download: "下载",
  downloadCode: "下载源码",
  versionGroup: "版本",
  lineCount: (count) => `${count} 行`,
};
export type AiArtifactTab = "preview" | "code";
export type AiArtifactVariant = "card" | "split" | "compact";
export type AiArtifactPreviewSurface = "plain" | "grid" | "obsidian";

/** 组件数据模型：生成产物的源码，可经 adapter 从自有接口数据转换 */
export interface AiArtifactData {
  /** 完整源码文本 */
  code: string;
  /** 代码语言标识，默认 "tsx" */
  language?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiArtifactLabels extends DataStateLabels {
  preview: string;
  code: string;
  copy: string;
  copied: string;
  copyCode: string;
  copiedCode: string;
  download: string;
  downloadCode: string;
  versionGroup: string;
  lineCount: (count: number) => string;
}

export interface AiArtifactBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children" | "onCopy">, DataStatusProps {
  /** 产物标题 */
  title: string;
  /** 容器布局形态：页签切换（card）、分栏对照（split）或紧凑卡片（compact） */
  variant?: AiArtifactVariant;
  /** 预览画布底纹：纯净底面（plain）、微点阵网格（grid）或暗色曜石（obsidian） */
  previewSurface?: AiArtifactPreviewSurface;
  /** 可选版本列表；多于 1 项时渲染版本切换胶囊，否则以徽章展示当前版本 */
  versions?: string[];
  /** 受控的当前版本 */
  version?: string;
  /** 非受控的初始版本，默认 versions 最后一项 */
  defaultVersion?: string;
  /** 切换版本回调 */
  onVersionChange?: (version: string) => void;
  /** 是否在源码视图显示行号 */
  showLineNumbers?: boolean;
  /** 实时渲染的预览内容 */
  preview?: ReactNode;
  /** 受控的当前页签 */
  tab?: AiArtifactTab;
  /** 非受控的初始页签 */
  defaultTab?: AiArtifactTab;
  /** 切换页签回调 */
  onTabChange?: (tab: AiArtifactTab) => void;
  /** 复制源码回调（组件内部同时写入剪贴板） */
  onCopy?: (code: string) => void;
  /** 下载源码回调；提供时工具栏显示下载按钮 */
  onDownload?: (code: string) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiArtifactLabels>;
}

export type AiArtifactProps<TSource = AiArtifactData> = AiArtifactBaseProps &
  DataSourceProps<AiArtifactData, TSource>;
type HighlightKind = "comment" | "string" | "tag" | "keyword" | "attr" | "number" | "punct";

const HIGHLIGHT_LIGHT_CLASS: Record<HighlightKind, string> = {
  comment: "italic text-zinc-600 dark:text-zinc-400",
  string: "text-emerald-700 dark:text-emerald-300",
  tag: "text-sky-700 dark:text-sky-300",
  keyword: "font-medium text-violet-700 dark:text-violet-300",
  attr: "text-amber-800 dark:text-amber-300",
  number: "text-rose-700 dark:text-rose-300",
  punct: "text-zinc-600 dark:text-zinc-400",
};

const HIGHLIGHT_OBSIDIAN_CLASS: Record<HighlightKind, string> = {
  comment: "italic text-zinc-400",
  string: "text-emerald-300",
  tag: "text-sky-300",
  keyword: "font-medium text-violet-300",
  attr: "text-amber-300",
  number: "text-rose-300",
  punct: "text-zinc-400",
};

const HIGHLIGHT_KINDS: HighlightKind[] = [
  "comment",
  "string",
  "tag",
  "keyword",
  "attr",
  "number",
  "punct",
];

const HIGHLIGHT_REGEX =
  /(\/\/.*$|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(--[a-zA-Z0-9-]+|<\/?[A-Za-z][A-Za-z0-9.-]*|\b[A-Z][A-Za-z0-9]*\b)|\b(export|import|from|default|const|let|var|function|return|type|interface|if|else|true|false|null|undefined|async|await|new)\b|(\b[a-z][a-zA-Z0-9-]*)(?=\s*[=:])|(\b\d+(?:\.\d+)?(?:px|rem|em|%|ms|s|K|M)?\b)|(\/>|[{}()[\];,])/g;

const resolveMatchKind = (match: RegExpExecArray): HighlightKind => {
  for (let i = 0; i < HIGHLIGHT_KINDS.length; i += 1) {
    if (match[i + 1] !== undefined) return HIGHLIGHT_KINDS[i] ?? "punct";
  }
  return "punct";
};

const highlightCodeLine = (line: string, obsidian: boolean): ReactNode => {
  if (!line) return " ";
  const palette = obsidian ? HIGHLIGHT_OBSIDIAN_CLASS : HIGHLIGHT_LIGHT_CLASS;
  const nodes: ReactNode[] = [];
  let cursor = 0;
  HIGHLIGHT_REGEX.lastIndex = 0;

  let match = HIGHLIGHT_REGEX.exec(line);
  while (match !== null) {
    if (match.index > cursor) {
      nodes.push(line.slice(cursor, match.index));
    }
    const kind = resolveMatchKind(match);
    nodes.push(
      <span key={match.index} className={palette[kind]}>
        {match[0]}
      </span>,
    );
    cursor = match.index + match[0].length;
    match = HIGHLIGHT_REGEX.exec(line);
  }

  if (cursor < line.length) {
    nodes.push(line.slice(cursor));
  }
  return nodes;
};
const ARTIFACT_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

const segmentTrackClass = (obsidian: boolean) =>
  cn(
    "inline-flex h-7 items-center gap-0.5 rounded-lg border border-solid p-0.5",
    obsidian
      ? "border-zinc-800 bg-zinc-900"
      : "border-border/75 bg-muted/65 dark:border-white/10 dark:bg-white/[0.04]",
  );

const segmentItemClass = (active: boolean, obsidian: boolean) => {
  if (active) {
    return obsidian
      ? "bg-zinc-800 text-zinc-100 shadow-2xs"
      : "bg-card text-foreground shadow-2xs dark:bg-white/12";
  }
  return obsidian
    ? "bg-transparent text-zinc-400 hover:text-zinc-100"
    : "bg-transparent text-muted-foreground hover:text-foreground";
};

const TabToggleButtons = ({
  tab,
  obsidian,
  labels,
  onTabChange,
}: {
  tab: AiArtifactTab;
  obsidian: boolean;
  labels: AiArtifactLabels;
  onTabChange: (next: AiArtifactTab) => void;
}) => (
  <div className={segmentTrackClass(obsidian)}>
    {(
      [
        { id: "preview", label: labels.preview, Icon: Eye },
        { id: "code", label: labels.code, Icon: Code2 },
      ] as const
    ).map(({ id, label, Icon }) => (
      <button
        key={id}
        type="button"
        aria-pressed={tab === id}
        onClick={() => onTabChange(id)}
        className={cn(
          "inline-flex h-full cursor-pointer items-center gap-1.5 rounded-md border border-solid border-transparent px-2.5 font-sans text-[11px] font-medium transition-colors",
          ARTIFACT_FOCUS_RING,
          segmentItemClass(tab === id, obsidian),
        )}
      >
        <Icon aria-hidden="true" className="size-3" />
        <span>{label}</span>
      </button>
    ))}
  </div>
);

const VersionSwitcher = ({
  activeVersion,
  versions,
  obsidian,
  groupLabel,
  onVersionChange,
}: {
  activeVersion?: string;
  versions?: string[];
  obsidian: boolean;
  groupLabel: string;
  onVersionChange: (ver: string) => void;
}) => {
  if (!versions || versions.length <= 1) {
    if (!activeVersion) return null;
    return (
      <span
        className={cn(
          "inline-flex items-center rounded-md border border-solid px-1.5 py-0.5 font-mono text-[11px] tabular-nums",
          obsidian
            ? "border-zinc-800 bg-zinc-900 text-zinc-300"
            : "border-border/75 bg-muted/50 text-muted-foreground dark:border-white/10 dark:bg-white/[0.04]",
        )}
      >
        {activeVersion}
      </span>
    );
  }
  return (
    <fieldset aria-label={groupLabel} className={cn("m-0 min-w-0", segmentTrackClass(obsidian))}>
      {versions.map((ver) => (
        <button
          key={ver}
          type="button"
          aria-pressed={activeVersion === ver}
          onClick={() => onVersionChange(ver)}
          className={cn(
            "inline-flex h-full cursor-pointer items-center rounded-md border border-solid border-transparent px-2 font-mono text-[11px] font-medium tabular-nums transition-colors",
            ARTIFACT_FOCUS_RING,
            segmentItemClass(activeVersion === ver, obsidian),
          )}
        >
          {ver}
        </button>
      ))}
    </fieldset>
  );
};

interface ToolbarActionsProps {
  variant: AiArtifactVariant;
  tab: AiArtifactTab;
  obsidian: boolean;
  copied: boolean;
  hasCode: boolean;
  hasDownload: boolean;
  labels: AiArtifactLabels;
  onTabChange: (next: AiArtifactTab) => void;
  onCopyClick: () => void;
  onDownloadClick: () => void;
}

const ToolbarActions = (p: ToolbarActionsProps) => {
  const actionBtn = cn(
    "inline-flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-solid px-2.5 font-sans text-[11px] font-medium transition-colors",
    ARTIFACT_FOCUS_RING,
    p.obsidian
      ? "border-zinc-800 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
      : "border-border/75 bg-card text-foreground hover:bg-accent dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]",
  );
  const iconTone = p.obsidian ? "text-zinc-300" : "text-muted-foreground";
  const { labels } = p;
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      {p.variant !== "split" && (
        <TabToggleButtons
          tab={p.tab}
          obsidian={p.obsidian}
          labels={labels}
          onTabChange={p.onTabChange}
        />
      )}
      {p.hasCode && (
        <button type="button" onClick={p.onCopyClick} className={actionBtn}>
          <span className="sr-only">{p.copied ? labels.copiedCode : labels.copyCode}</span>
          {p.copied ? (
            <Check aria-hidden="true" className="size-3 text-success" />
          ) : (
            <Copy aria-hidden="true" className={cn("size-3", iconTone)} />
          )}
          <span aria-hidden="true">{p.copied ? labels.copied : labels.copy}</span>
        </button>
      )}
      {p.hasCode && p.hasDownload && (
        <button type="button" onClick={p.onDownloadClick} className={actionBtn}>
          <span className="sr-only">{labels.downloadCode}</span>
          <Download aria-hidden="true" className={cn("size-3", iconTone)} />
          <span aria-hidden="true">{labels.download}</span>
        </button>
      )}
    </div>
  );
};

interface ArtifactToolbarProps {
  title: string;
  variant: AiArtifactVariant;
  obsidian: boolean;
  activeVersion?: string;
  versions?: string[];
  language: string;
  lineCount?: number;
  tab: AiArtifactTab;
  copied: boolean;
  hasDownload: boolean;
  labels: AiArtifactLabels;
  onVersionChange: (ver: string) => void;
  onTabChange: (next: AiArtifactTab) => void;
  onCopyClick: () => void;
  onDownloadClick: () => void;
}

const ToolbarTitleMeta = (p: ArtifactToolbarProps) => {
  const muted = p.obsidian ? "text-zinc-400" : "text-muted-foreground";
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex size-6.5 shrink-0 items-center justify-center rounded-lg border border-solid",
          p.obsidian
            ? "border-zinc-700 bg-zinc-900 text-zinc-200"
            : "border-border/80 bg-card text-foreground shadow-2xs dark:border-white/10 dark:bg-white/[0.05]",
        )}
      >
        <FileCode2 className="size-3.5" />
      </span>
      <span className="truncate font-mono text-xs font-semibold tracking-tight">{p.title}</span>
      <VersionSwitcher
        activeVersion={p.activeVersion}
        versions={p.versions}
        obsidian={p.obsidian}
        groupLabel={p.labels.versionGroup}
        onVersionChange={p.onVersionChange}
      />
      {p.lineCount !== undefined && (
        <span className={cn("hidden shrink-0 font-mono text-[11px] tabular-nums xl:inline", muted)}>
          {p.language.toUpperCase()} · {p.labels.lineCount(p.lineCount)}
        </span>
      )}
    </div>
  );
};

const ArtifactToolbar = (p: ArtifactToolbarProps) => (
  <div
    className={cn(
      "flex items-center justify-between gap-2 border-b border-solid",
      p.variant === "compact" ? "px-3.5 py-2" : "px-3.5 py-2.5",
      p.obsidian
        ? "border-zinc-800 bg-zinc-900/80"
        : "border-border/75 bg-muted/30 dark:border-white/10 dark:bg-white/[0.025]",
    )}
  >
    <ToolbarTitleMeta {...p} />
    <ToolbarActions
      variant={p.variant}
      tab={p.tab}
      obsidian={p.obsidian}
      copied={p.copied}
      hasCode={p.lineCount !== undefined}
      hasDownload={p.hasDownload}
      labels={p.labels}
      onTabChange={p.onTabChange}
      onCopyClick={p.onCopyClick}
      onDownloadClick={p.onDownloadClick}
    />
  </div>
);
const CodeLineRow = ({
  tokens,
  lineNumber,
  showLineNumbers,
  obsidian,
}: {
  tokens: ReactNode;
  lineNumber: number;
  showLineNumbers: boolean;
  obsidian: boolean;
}) => (
  <span
    className={cn(
      "flex items-baseline px-4 transition-colors",
      obsidian ? "hover:bg-white/[0.03]" : "hover:bg-foreground/[0.03]",
    )}
  >
    {showLineNumbers && (
      <span
        aria-hidden="true"
        className={cn(
          "mr-4 w-7 shrink-0 select-none border-r border-solid pr-3 text-right text-[11px] tabular-nums",
          obsidian
            ? "border-zinc-800/90 text-zinc-400"
            : "border-border/70 text-zinc-600 dark:border-white/10 dark:text-zinc-400",
        )}
      >
        {lineNumber}
      </span>
    )}
    <span className="whitespace-pre">{tokens}</span>
  </span>
);

const CodePane = ({
  lines,
  showLineNumbers,
  obsidian,
}: {
  lines: string[];
  showLineNumbers: boolean;
  obsidian: boolean;
}) => {
  const highlighted = useMemo(
    () => lines.map((line) => highlightCodeLine(line, obsidian)),
    [lines, obsidian],
  );
  return (
    <div
      className={cn(
        "flex h-full min-h-52 flex-col",
        obsidian
          ? "bg-zinc-950 text-zinc-100"
          : "bg-zinc-50/80 text-zinc-800 dark:bg-zinc-950/90 dark:text-zinc-100",
      )}
    >
      <pre
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- WCAG scrollable-region-focusable 要求横向滚动代码区支持键盘聚焦
        tabIndex={0}
        className="m-0 flex-1 overflow-x-auto py-3.5 font-mono text-xs leading-6 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <code className="flex min-w-max flex-col">
          {highlighted.map((tokens, idx) => (
            <CodeLineRow
              key={idx}
              tokens={tokens}
              lineNumber={idx + 1}
              showLineNumbers={showLineNumbers}
              obsidian={obsidian}
            />
          ))}
        </code>
      </pre>
    </div>
  );
};

const PreviewPane = ({
  preview,
  previewSurface,
}: {
  preview: ReactNode;
  previewSurface: AiArtifactPreviewSurface;
}) => (
  <div
    className={cn(
      "relative flex h-full min-h-56 items-center justify-center overflow-hidden p-6 sm:p-8",
      ARTIFACT_PREVIEW_SURFACE[previewSurface],
    )}
  >
    {previewSurface === "grid" && (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,color-mix(in_srgb,var(--ui-card,var(--card))_82%,transparent)_100%)]"
      />
    )}
    <div className="relative z-10 flex w-full items-center justify-center">{preview}</div>
  </div>
);

const ArtifactStage = ({
  variant,
  tab,
  preview,
  previewSurface,
  lines,
  showLineNumbers,
}: {
  variant: AiArtifactVariant;
  tab: AiArtifactTab;
  preview: ReactNode;
  previewSurface: AiArtifactPreviewSurface;
  lines: string[];
  showLineNumbers: boolean;
}) => {
  const obsidian = previewSurface === "obsidian";
  if (variant === "split") {
    return (
      <div
        className={cn(
          "grid grid-cols-1 items-stretch divide-y md:grid-cols-2 md:divide-x md:divide-y-0",
          obsidian ? "divide-zinc-800" : "divide-border/75 dark:divide-white/10",
        )}
      >
        <PreviewPane preview={preview} previewSurface={previewSurface} />
        <CodePane lines={lines} showLineNumbers={showLineNumbers} obsidian={obsidian} />
      </div>
    );
  }
  return tab === "preview" ? (
    <PreviewPane preview={preview} previewSurface={previewSurface} />
  ) : (
    <CodePane lines={lines} showLineNumbers={showLineNumbers} obsidian={obsidian} />
  );
};
const useCopyFeedback = (code: string, onCopy?: (code: string) => void) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );
  const triggerCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    onCopy?.(code);
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setCopied(false);
    }, 1500);
  };
  return { copied, triggerCopy };
};

/** 受控 / 非受控值：传入 value 时以外部为准，变更始终回调 onChange */
function useControllable<T>(value: T | undefined, initial: T, onChange?: (next: T) => void) {
  const [inner, setInner] = useState(initial);
  const set = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [value === undefined ? inner : value, set] as const;
}

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: AiArtifactProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    labels: _labels,
    title: _title,
    variant: _variant,
    previewSurface: _previewSurface,
    versions: _versions,
    version: _version,
    defaultVersion: _defaultVersion,
    onVersionChange: _onVersionChange,
    showLineNumbers: _showLineNumbers,
    preview: _preview,
    tab: _tab,
    defaultTab: _defaultTab,
    onTabChange: _onTabChange,
    onCopy: _onCopy,
    onDownload: _onDownload,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function resolveArtifactConfig<TSource>(props: AiArtifactProps<TSource>) {
  const variant = props.variant ?? "card";
  const previewSurface = props.previewSurface ?? "grid";
  return {
    variant,
    previewSurface,
    obsidian: previewSurface === "obsidian",
    showLineNumbers: props.showLineNumbers ?? true,
    initialTab: props.defaultTab ?? "preview",
    initialVersion: props.defaultVersion ?? props.versions?.at(-1) ?? "",
  };
}

function useArtifactState<TSource>(props: AiArtifactProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data?.code);
  const settled = status === "success" ? data : undefined;
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_ARTIFACT_LABELS, ...props.labels }),
    [props.labels],
  );
  const config = resolveArtifactConfig(props);
  const code = settled?.code ?? "";
  const lines = useMemo(() => code.split("\n"), [code]);
  const [tab, setTab] = useControllable(props.tab, config.initialTab, props.onTabChange);
  const [activeVersion, setActiveVersion] = useControllable(
    props.version,
    config.initialVersion,
    props.onVersionChange,
  );
  const { copied, triggerCopy } = useCopyFeedback(code, props.onCopy);
  return {
    status,
    settled,
    labels,
    config,
    code,
    lines,
    tab,
    setTab,
    activeVersion,
    setActiveVersion,
    copied,
    triggerCopy,
  };
}

function ArtifactBody<TSource>({
  props,
  state,
}: {
  props: AiArtifactProps<TSource>;
  state: ReturnType<typeof useArtifactState<TSource>>;
}) {
  const { variant, previewSurface, showLineNumbers } = state.config;
  return (
    <DataState
      status={state.status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={state.labels}
      className="min-h-52"
    >
      <ArtifactStage
        variant={variant}
        tab={state.tab}
        preview={props.preview}
        previewSurface={previewSurface}
        lines={state.lines}
        showLineNumbers={showLineNumbers}
      />
    </DataState>
  );
}

export function AiArtifact<TSource = AiArtifactData>(props: AiArtifactProps<TSource>) {
  const s = useArtifactState(props);
  const { variant, obsidian } = s.config;

  return (
    <div
      data-slot="ai-artifact"
      data-variant={variant}
      data-status={s.status}
      aria-busy={s.status === "loading" || undefined}
      className={cn(artifactShellVariants({ obsidian }), props.className)}
      {...nativeDivProps(props)}
    >
      <ArtifactToolbar
        title={props.title}
        variant={variant}
        obsidian={obsidian}
        activeVersion={s.activeVersion}
        versions={props.versions}
        language={s.settled?.language ?? "tsx"}
        lineCount={s.settled ? s.lines.length : undefined}
        tab={s.tab}
        copied={s.copied}
        hasDownload={Boolean(props.onDownload)}
        labels={s.labels}
        onVersionChange={s.setActiveVersion}
        onTabChange={s.setTab}
        onCopyClick={s.triggerCopy}
        onDownloadClick={() => props.onDownload?.(s.code)}
      />
      <ArtifactBody props={props} state={s} />
    </div>
  );
}
