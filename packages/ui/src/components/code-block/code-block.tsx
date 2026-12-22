"use client";

/**
 * CodeBlock：工作室质感代码展示原语，支持文件名栏、行号、高亮行/Diff 行、一键复制与长代码折叠。
 */
import { cn } from "@matt-ui/utils";
import { FileCode2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CodeCollapseBar, CopyCodeButton } from "./code-block-parts.js";
import { tokenizeCodeLine } from "./code-block-tokenize.js";
import { DEFAULT_CODE_BLOCK_LABELS } from "./code-block.model.js";
import type { CodeBlockLabels, CodeBlockProps } from "./code-block.types.js";
import { CODE_TOKEN_CLASS, codeBlockShellVariants } from "./code-block.variants.js";

const CodeHeader = ({
  filename,
  language,
  copyable,
  copied,
  headerActions,
  labels,
  onCopy,
}: {
  filename?: string;
  language?: string;
  copyable: boolean;
  copied: boolean;
  labels: CodeBlockLabels;
  headerActions?: CodeBlockProps["headerActions"];
  onCopy: () => void;
}) => {
  if (!filename && !language && !copyable && !headerActions) return null;
  return (
    <div
      data-slot="code-block-header"
      className="flex items-center justify-between gap-2 border-b border-solid border-border/80 bg-muted/45 px-4 py-2.5"
    >
      <div className="flex min-w-0 items-center gap-2">
        {filename && (
          <span className="inline-flex min-w-0 items-center gap-1.5 font-mono text-xs font-medium text-foreground">
            <FileCode2 aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate">{filename}</span>
          </span>
        )}
        {language && (
          <span className="inline-flex items-center rounded-md border border-solid border-border/80 bg-card px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground uppercase">
            {language}
          </span>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        {headerActions}
        {copyable && <CopyCodeButton copied={copied} labels={labels} onCopy={onCopy} />}
      </div>
    </div>
  );
};

const lineBackground = (highlighted: boolean, diff?: "added" | "removed") => {
  if (diff === "added") return "bg-success/10";
  if (diff === "removed") return "bg-destructive/10";
  return highlighted ? "bg-signal/10" : "";
};

const CodeLineRow = ({
  line,
  lineNumber,
  showLineNumbers,
  highlighted,
  diff,
}: {
  line: string;
  lineNumber: number;
  showLineNumbers: boolean;
  highlighted: boolean;
  diff?: "added" | "removed";
}) => (
  <div
    data-line={lineNumber}
    data-highlight={highlighted ? "true" : undefined}
    data-diff={diff}
    className={cn("flex min-w-max px-4 leading-6", lineBackground(highlighted, diff))}
  >
    {showLineNumbers && (
      <span
        aria-hidden="true"
        className="mr-4 inline-block w-7 shrink-0 text-right font-mono text-[11px] text-muted-foreground select-none tabular-nums"
      >
        {lineNumber}
      </span>
    )}
    {diff && (
      <span
        aria-hidden="true"
        className={cn(
          "mr-2 inline-block w-3 shrink-0 font-mono text-xs font-semibold select-none",
          diff === "added" ? "text-success" : "text-destructive",
        )}
      >
        {diff === "added" ? "+" : "-"}
      </span>
    )}
    <span className="font-mono text-[13px] whitespace-pre">
      {tokenizeCodeLine(line).map((tok, idx) => (
        <span key={idx} className={CODE_TOKEN_CLASS[tok.kind]}>
          {tok.text}
        </span>
      ))}
    </span>
  </div>
);

const resolveLineDiff = (
  num: number,
  added: Set<number>,
  removed: Set<number>,
): "added" | "removed" | undefined =>
  added.has(num) ? "added" : removed.has(num) ? "removed" : undefined;

const CodeViewport = ({
  label,
  visibleLines,
  showLineNumbers,
  highlightSet,
  addedSet,
  removedSet,
}: {
  label: string;
  visibleLines: string[];
  showLineNumbers: boolean;
  highlightSet: Set<number>;
  addedSet: Set<number>;
  removedSet: Set<number>;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    aria-label={label}
    data-slot="code-block-viewport"
    className="w-full overflow-x-auto py-3 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
  >
    <code className="block min-w-full">
      {visibleLines.map((line, idx) => (
        <CodeLineRow
          key={idx + 1}
          line={line}
          lineNumber={idx + 1}
          showLineNumbers={showLineNumbers}
          highlighted={highlightSet.has(idx + 1)}
          diff={resolveLineDiff(idx + 1, addedSet, removedSet)}
        />
      ))}
    </code>
  </div>
);

const useExpanded = (props: CodeBlockProps) => {
  const [inner, setInner] = useState(props.defaultExpanded ?? false);
  const expanded = props.expanded ?? inner;
  const toggle = () => {
    if (props.expanded === undefined) setInner(!expanded);
    props.onExpandedChange?.(!expanded);
  };
  return [expanded, toggle] as const;
};

const useCopyFeedback = (code: string, onCopied?: (code: string) => void) => {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(code);
    } catch {
      // 剪贴板不可用时不展示成功反馈，也不通知使用者
      return;
    }
    onCopied?.(code);
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  };
  return [copied, copy] as const;
};

const useCodeBlockState = (props: CodeBlockProps) => {
  const [copied, onCopy] = useCopyFeedback(props.code, props.onCopy);
  const [expanded, toggleExpand] = useExpanded(props);
  const lines = useMemo(() => props.code.replace(/\r\n/g, "\n").split("\n"), [props.code]);
  const highlightSet = useMemo(() => new Set(props.highlightLines ?? []), [props.highlightLines]);
  const addedSet = useMemo(() => new Set(props.addedLines ?? []), [props.addedLines]);
  const removedSet = useMemo(() => new Set(props.removedLines ?? []), [props.removedLines]);
  const labels = useMemo(() => ({ ...DEFAULT_CODE_BLOCK_LABELS, ...props.labels }), [props.labels]);
  const canCollapse = Boolean(props.maxVisibleLines && lines.length > props.maxVisibleLines);
  const visibleLines = canCollapse && !expanded ? lines.slice(0, props.maxVisibleLines) : lines;
  return {
    copied,
    expanded,
    toggleExpand,
    totalLines: lines.length,
    visibleLines,
    highlightSet,
    addedSet,
    removedSet,
    canCollapse,
    labels,
    onCopy,
  };
};

const nativeDivProps = (props: CodeBlockProps) => {
  const {
    code: _code,
    language: _language,
    filename: _filename,
    variant: _variant,
    showLineNumbers: _showLineNumbers,
    copyable: _copyable,
    highlightLines: _h,
    addedLines: _a,
    removedLines: _r,
    maxVisibleLines: _m,
    expanded: _e,
    defaultExpanded: _de,
    onExpandedChange: _oe,
    onCopy: _oc,
    labels: _l,
    headerActions: _ha,
    className: _className,
    ...rest
  } = props;
  return rest;
};

export const CodeBlock = (props: CodeBlockProps) => {
  const variant = props.variant ?? "default";
  const showLineNumbers = props.showLineNumbers ?? true;
  const copyable = props.copyable ?? true;
  const s = useCodeBlockState(props);

  return (
    <div
      data-slot="code-block"
      data-variant={variant}
      className={cn(codeBlockShellVariants({ variant }), props.className)}
      {...nativeDivProps(props)}
    >
      <CodeHeader
        filename={props.filename}
        language={props.language}
        copyable={copyable}
        copied={s.copied}
        headerActions={props.headerActions}
        labels={s.labels}
        onCopy={() => void s.onCopy()}
      />
      <CodeViewport
        label={s.labels.viewport(props.filename)}
        visibleLines={s.visibleLines}
        showLineNumbers={showLineNumbers}
        highlightSet={s.highlightSet}
        addedSet={s.addedSet}
        removedSet={s.removedSet}
      />
      {s.canCollapse && (
        <CodeCollapseBar
          expanded={s.expanded}
          totalLines={s.totalLines}
          labels={s.labels}
          onToggle={s.toggleExpand}
        />
      )}
    </div>
  );
};
