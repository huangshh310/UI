// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * CodeBlock：工作室质感代码展示原语，支持文件名栏、行号、高亮行/Diff 行、一键复制与长代码折叠。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Check, ChevronDown, Copy, FileCode2 } from "lucide-react";
import { type ComponentProps, type ReactNode, useEffect, useMemo, useRef, useState } from "react";

export const codeBlockShellVariants = cva(
  "relative flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-solid font-sans text-foreground",
  {
    variants: {
      variant: {
        default:
          "border-border bg-card shadow-[inset_0_1px_0_var(--ui-specular),0_2px_10px_-3px_color-mix(in_oklab,var(--ui-shadow-color)_6%,transparent)]",
        elevated:
          "border-border bg-card shadow-[inset_0_1px_0_var(--ui-specular),0_12px_32px_-12px_color-mix(in_oklab,var(--ui-shadow-color)_16%,transparent)]",
        minimal: "border-border/75 bg-muted/40 shadow-none",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export const CODE_TOKEN_CLASS: Record<CodeTokenKind, string> = {
  plain: "text-foreground",
  keyword: "font-medium text-info",
  string: "text-success",
  comment: "italic text-muted-foreground",
  number: "text-warning",
};
export type CodeBlockVariant = "default" | "elevated" | "minimal";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface CodeBlockLabels {
  /** 复制按钮可见文字 */
  copy: string;
  /** 复制成功后的可见文字 */
  copied: string;
  /** 复制按钮的无障碍名称 */
  copyCode: string;
  /** 复制成功后复制按钮的无障碍名称 */
  copiedCode: string;
  /** 展开后折叠按钮文字 */
  collapse: string;
  /** 折叠时展开按钮文字 */
  expand: (totalLines: number) => string;
  /** 可滚动代码区域的无障碍名称 */
  viewport: (filename?: string) => string;
}

export interface CodeBlockProps extends Omit<ComponentProps<"div">, "children" | "onCopy"> {
  /** 源代码文本 */
  code: string;
  /** 语言标签（如 tsx / bash / css / json） */
  language?: string;
  /** 文件名或命令栏标题 */
  filename?: string;
  /** 视觉表面层级 */
  variant?: CodeBlockVariant;
  /** 是否显示行号，默认 true */
  showLineNumbers?: boolean;
  /** 是否显示右上角复制按钮，默认 true */
  copyable?: boolean;
  /** 高亮行号（1-based） */
  highlightLines?: number[];
  /** 新增 Diff 行号（1-based） */
  addedLines?: number[];
  /** 删除 Diff 行号（1-based） */
  removedLines?: number[];
  /** 超过指定行数时自动折叠并展示展开按钮 */
  maxVisibleLines?: number;
  /** 受控的长代码展开状态 */
  expanded?: boolean;
  /** 非受控的初始展开状态，默认 false */
  defaultExpanded?: boolean;
  /** 展开状态变化时触发 */
  onExpandedChange?: (expanded: boolean) => void;
  /** 代码写入剪贴板后触发，参数为复制的完整代码 */
  onCopy?: (code: string) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<CodeBlockLabels>;
  /** 页头右侧扩展操作槽 */
  headerActions?: ReactNode;
}
const CopyCodeButton = ({
  copied,
  labels,
  onCopy,
}: {
  copied: boolean;
  labels: CodeBlockLabels;
  onCopy: () => void;
}) => (
  <button
    type="button"
    data-slot="code-block-copy"
    aria-label={copied ? labels.copiedCode : labels.copyCode}
    onClick={onCopy}
    className="box-border inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-solid border-border/80 bg-card px-2 font-sans text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
  >
    {copied ? (
      <>
        <Check aria-hidden="true" className="size-3.5 text-success" />
        <span>{labels.copied}</span>
      </>
    ) : (
      <>
        <Copy aria-hidden="true" className="size-3.5 text-muted-foreground" />
        <span>{labels.copy}</span>
      </>
    )}
  </button>
);

const CodeCollapseBar = ({
  expanded,
  totalLines,
  labels,
  onToggle,
}: {
  expanded: boolean;
  totalLines: number;
  labels: CodeBlockLabels;
  onToggle: () => void;
}) => (
  <button
    type="button"
    data-slot="code-block-toggle"
    aria-expanded={expanded}
    onClick={onToggle}
    className="flex w-full cursor-pointer items-center justify-center gap-1.5 border-t border-solid border-border/80 bg-muted/35 py-2 font-sans text-xs font-medium text-info transition-colors hover:bg-accent outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
  >
    <span>{expanded ? labels.collapse : labels.expand(totalLines)}</span>
    <ChevronDown
      aria-hidden="true"
      className={cn(
        "size-3.5 transition-transform duration-(--ui-duration-fast)",
        expanded && "rotate-180",
      )}
    />
  </button>
);
type CodeTokenKind = "plain" | "keyword" | "string" | "comment" | "number";

interface CodeToken {
  kind: CodeTokenKind;
  text: string;
}

const KEYWORDS = new Set([
  "import",
  "export",
  "from",
  "const",
  "let",
  "var",
  "function",
  "return",
  "if",
  "else",
  "type",
  "interface",
  "async",
  "await",
  "true",
  "false",
  "null",
  "default",
  "pnpm",
  "npx",
]);

const MAX_TOKENIZE_LENGTH = 2000;

const isIdentStart = (ch: string) =>
  (ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z") || ch === "_" || ch === "$";

const isIdentChar = (ch: string) => isIdentStart(ch) || (ch >= "0" && ch <= "9") || ch === "-";

const isDigit = (ch: string) => ch >= "0" && ch <= "9";

const isCommentStart = (line: string, i: number) => {
  const ch = line[i] ?? "";
  return (ch === "/" && line[i + 1] === "/") || (ch === "#" && (i === 0 || line[i - 1] === " "));
};

const readQuoted = (line: string, start: number, quote: string): number => {
  let i = start + 1;
  while (i < line.length) {
    if (line[i] === "\\" && i + 1 < line.length) {
      i += 2;
      continue;
    }
    if (line[i] === quote) return i + 1;
    i += 1;
  }
  return line.length;
};

const readWhile = (line: string, start: number, test: (ch: string) => boolean): number => {
  let i = start + 1;
  while (i < line.length && test(line[i] ?? "")) i += 1;
  return i;
};

const readNextToken = (line: string, i: number): { kind: CodeTokenKind; end: number } => {
  const ch = line[i] ?? "";
  if (isCommentStart(line, i)) return { kind: "comment", end: line.length };
  if (ch === '"' || ch === "'" || ch === "`")
    return { kind: "string", end: readQuoted(line, i, ch) };
  if (isIdentStart(ch)) {
    const end = readWhile(line, i, isIdentChar);
    return { kind: KEYWORDS.has(line.slice(i, end)) ? "keyword" : "plain", end };
  }
  if (isDigit(ch))
    return { kind: "number", end: readWhile(line, i, (c) => isDigit(c) || c === ".") };
  return { kind: "plain", end: i + 1 };
};

const pushToken = (tokens: CodeToken[], kind: CodeTokenKind, text: string) => {
  const prev = tokens[tokens.length - 1];
  if (prev && prev.kind === kind) prev.text += text;
  else tokens.push({ kind, text });
};

/** 对单行代码进行 O(n) 线性分词，超长行安全回退为纯文本 */
const tokenizeCodeLine = (line: string): CodeToken[] => {
  if (line.length === 0) return [{ kind: "plain", text: " " }];
  if (line.length > MAX_TOKENIZE_LENGTH) return [{ kind: "plain", text: line }];

  const tokens: CodeToken[] = [];
  let i = 0;
  while (i < line.length) {
    const { kind, end } = readNextToken(line, i);
    pushToken(tokens, kind, line.slice(i, end));
    i = end;
  }
  return tokens;
};
export const DEFAULT_CODE_BLOCK_LABELS: CodeBlockLabels = {
  copy: "复制",
  copied: "已复制",
  copyCode: "复制代码",
  copiedCode: "已复制代码",
  collapse: "收起代码",
  expand: (totalLines) => `展开全部 ${totalLines} 行`,
  viewport: (filename) => (filename ? `${filename} 代码内容` : "代码内容"),
};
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
