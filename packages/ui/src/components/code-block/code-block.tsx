"use client";

/**
 * CodeBlock：工作室质感代码展示原语，支持文件名栏、行号、高亮行/Diff 行、一键复制与长代码折叠。
 */
import { cn } from "@matt-ui/utils";
import { Check, ChevronDown, Copy, FileCode2 } from "lucide-react";
import { useMemo, useState } from "react";
import { tokenizeCodeLine } from "./code-block-tokenize.js";
import type { CodeBlockProps } from "./code-block.types.js";
import { CODE_TOKEN_CLASS, codeBlockShellVariants } from "./code-block.variants.js";

const CopyCodeButton = ({ copied, onCopy }: { copied: boolean; onCopy: () => void }) => (
  <button
    type="button"
    aria-label={copied ? "已复制代码" : "复制代码"}
    onClick={onCopy}
    className="box-border inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-solid border-border/80 bg-card px-2 font-sans text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring"
  >
    {copied ? (
      <>
        <Check aria-hidden="true" className="size-3.5 text-success" />
        <span>已复制</span>
      </>
    ) : (
      <>
        <Copy aria-hidden="true" className="size-3.5 text-muted-foreground" />
        <span>复制</span>
      </>
    )}
  </button>
);

const CodeHeader = ({
  filename,
  language,
  copyable,
  copied,
  headerActions,
  onCopy,
}: {
  filename?: string;
  language?: string;
  copyable: boolean;
  copied: boolean;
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
        {copyable && <CopyCodeButton copied={copied} onCopy={onCopy} />}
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

const CodeCollapseBar = ({
  expanded,
  totalLines,
  onToggle,
}: {
  expanded: boolean;
  totalLines: number;
  onToggle: () => void;
}) => (
  <button
    type="button"
    onClick={onToggle}
    className="flex w-full cursor-pointer items-center justify-center gap-1.5 border-t border-solid border-border/80 bg-muted/35 py-2 font-sans text-xs font-medium text-info transition-colors hover:bg-accent outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset"
  >
    <span>{expanded ? "收起代码" : `展开全部 ${totalLines} 行`}</span>
    <ChevronDown
      aria-hidden="true"
      className={cn(
        "size-3.5 transition-transform duration-(--ui-duration-fast)",
        expanded && "rotate-180",
      )}
    />
  </button>
);

const resolveLineDiff = (
  num: number,
  added: Set<number>,
  removed: Set<number>,
): "added" | "removed" | undefined =>
  added.has(num) ? "added" : removed.has(num) ? "removed" : undefined;

const CodeViewport = ({
  filename,
  visibleLines,
  showLineNumbers,
  highlightSet,
  addedSet,
  removedSet,
}: {
  filename?: string;
  visibleLines: string[];
  showLineNumbers: boolean;
  highlightSet: Set<number>;
  addedSet: Set<number>;
  removedSet: Set<number>;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    aria-label={filename ? `${filename} 代码内容` : "代码内容"}
    className="w-full overflow-x-auto py-3 outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset"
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

const useCodeBlockState = (props: CodeBlockProps) => {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const lines = useMemo(() => props.code.replace(/\r\n/g, "\n").split("\n"), [props.code]);
  const highlightSet = useMemo(() => new Set(props.highlightLines ?? []), [props.highlightLines]);
  const addedSet = useMemo(() => new Set(props.addedLines ?? []), [props.addedLines]);
  const removedSet = useMemo(() => new Set(props.removedLines ?? []), [props.removedLines]);
  const canCollapse = Boolean(props.maxVisibleLines && lines.length > props.maxVisibleLines);
  const visibleLines = canCollapse && !expanded ? lines.slice(0, props.maxVisibleLines) : lines;
  const onCopy = () => {
    void navigator.clipboard?.writeText(props.code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  return {
    copied,
    expanded,
    toggleExpand: () => setExpanded((prev) => !prev),
    totalLines: lines.length,
    visibleLines,
    highlightSet,
    addedSet,
    removedSet,
    canCollapse,
    onCopy,
  };
};

export const CodeBlock = (props: CodeBlockProps) => {
  const {
    code: _code,
    language,
    filename,
    variant = "default",
    showLineNumbers = true,
    copyable = true,
    highlightLines: _h,
    addedLines: _a,
    removedLines: _r,
    maxVisibleLines: _m,
    headerActions,
    className,
    ...rest
  } = props;
  const s = useCodeBlockState(props);

  return (
    <div
      data-slot="code-block"
      data-variant={variant}
      className={cn(codeBlockShellVariants({ variant }), className)}
      {...rest}
    >
      <CodeHeader
        filename={filename}
        language={language}
        copyable={copyable}
        copied={s.copied}
        headerActions={headerActions}
        onCopy={s.onCopy}
      />
      <CodeViewport
        filename={filename}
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
          onToggle={s.toggleExpand}
        />
      )}
    </div>
  );
};
