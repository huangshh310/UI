/**
 * CodeBlock 的内部操作部件：复制按钮与长代码折叠栏。
 */
import { cn } from "@matt-ui/utils";
import { Check, ChevronDown, Copy } from "lucide-react";
import type { CodeBlockLabels } from "./code-block.types.js";

export const CopyCodeButton = ({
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

export const CodeCollapseBar = ({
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
