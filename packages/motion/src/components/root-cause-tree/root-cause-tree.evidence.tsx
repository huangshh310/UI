import { cn } from "@matt-ui/utils";
import { Check, Copy, FileText, Terminal } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { ResolvedCause, TreeSummary } from "./root-cause-tree.model.js";
import type { CauseEvidence, CauseNode, RootCauseAction } from "./root-cause-tree.types.js";
import {
  rctCodeBox,
  rctEvidenceFrame,
  rctEvidenceInner,
  rctFileChip,
} from "./root-cause-tree.variants.js";

function statusMetaText(item: ResolvedCause, formatTime: (ms: number) => string) {
  const suffix = item.node.at !== undefined ? ` · ${formatTime(item.node.at)}` : "";
  if (item.isRoot) return item.lit ? "已定位根因" : "排查中";
  if (item.status === "confirmed") return `${item.isLeaf ? "根因" : "已确认"}${suffix}`;
  if (item.status === "ruled-out") return `已排除${suffix}`;
  if (item.status === "checking") return "排查中";
  return "待排查";
}

function defaultVerdict(item: ResolvedCause, summary: TreeSummary) {
  if (item.node.verdict) return item.node.verdict;
  if (item.isRoot) {
    return summary.rootCauses.length > 0
      ? `已定位 ${summary.rootCauses.length} 项根因，共排除 ${summary.ruledOutCount} 项干扰假设。`
      : `共 ${summary.totalHypotheses} 项假设待排查。`;
  }
  if (item.status === "checking") return "正在验证该假设并采集诊断日志…";
  if (item.status === "open") return "尚未执行该分支排查。";
  return "已记录排查结果。";
}

function renderEvidenceLines(evidence: CauseEvidence) {
  const isDiff = evidence.kind.toLowerCase() === "diff";
  const lines = evidence.content.split("\n");
  return lines.map((line, idx) => {
    const added = isDiff && line.startsWith("+");
    const removed = isDiff && line.startsWith("-");
    return (
      <span
        key={idx}
        className={cn(
          "block whitespace-pre",
          added && "rounded-[3px] bg-success/10 px-1 text-success",
          removed && "rounded-[3px] bg-destructive/10 px-1 text-destructive",
        )}
      >
        {line}
      </span>
    );
  });
}

function EvidenceBlock({ evidence }: { evidence: CauseEvidence }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard.writeText(evidence.content).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    });
  };
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2 text-[11px] leading-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="shrink-0 font-semibold tracking-wider text-muted-foreground uppercase">
            {evidence.kind}
          </span>
          {evidence.source && (
            <span className="truncate font-mono text-muted-foreground">{evidence.source}</span>
          )}
        </div>
        <button
          type="button"
          aria-label={copied ? "已复制证据内容" : "复制证据内容"}
          onClick={handleCopy}
          className="m-0 inline-flex h-5 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-sm border-0 bg-transparent px-1.5 font-sans text-[11px] whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          {copied ? <Check size={11} aria-hidden="true" /> : <Copy size={11} aria-hidden="true" />}
          <span>{copied ? "已复制" : "复制"}</span>
        </button>
      </div>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 纯滚动代码块容器需支持键盘聚焦滚动 */}
      <pre tabIndex={0} className={rctCodeBox}>
        <code>{renderEvidenceLines(evidence)}</code>
      </pre>
    </div>
  );
}

function EvidenceActions({
  cause,
  onAction,
}: {
  cause: CauseNode;
  onAction: (cause: CauseNode, action: RootCauseAction) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2 pt-0.5">
      <button
        type="button"
        onClick={() => onAction(cause, "retry")}
        className="m-0 inline-flex h-7 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-card px-2.5 font-sans text-xs font-medium text-card-foreground ring-1 ring-border transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring group-data-[surface=classic]/rct:rounded-lg"
      >
        从此重试
      </button>
      <button
        type="button"
        onClick={() => onAction(cause, "fix")}
        className="m-0 inline-flex h-7 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-foreground px-3 font-sans text-xs font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-ring group-data-[surface=classic]/rct:rounded-lg"
      >
        立即修复
      </button>
    </div>
  );
}

function EvidenceHeader({
  item,
  formatTime,
}: {
  item: ResolvedCause;
  formatTime: (ms: number) => string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground"
        >
          {item.node.icon ?? <Terminal size={13} />}
        </span>
        <span className="truncate text-[0.8125rem] leading-5 font-semibold text-card-foreground">
          {item.node.title}
        </span>
      </div>
      <span className="shrink-0 text-[11.5px] font-medium text-muted-foreground tabular-nums">
        {statusMetaText(item, formatTime)}
      </span>
    </div>
  );
}

function EvidenceFiles({ files }: { files?: readonly string[] }) {
  if (!files?.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {files.map((file) => (
        <span key={file} className={rctFileChip}>
          <FileText size={10} aria-hidden="true" className="shrink-0" />
          <span className="font-mono">{file}</span>
        </span>
      ))}
    </div>
  );
}

export function EvidencePanel(props: {
  item: ResolvedCause;
  summary: TreeSummary;
  formatTime: (ms: number) => string;
  reduced: boolean;
  onAction?: (cause: CauseNode, action: RootCauseAction) => void;
}) {
  const { item, summary, onAction } = props;
  const isRootCause = !item.isRoot && item.isLeaf && item.status === "confirmed";
  return (
    <motion.div
      aria-live="polite"
      layout={!props.reduced}
      transition={props.reduced ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
      className={rctEvidenceFrame}
    >
      <div className={rctEvidenceInner}>
        <EvidenceHeader item={item} formatTime={props.formatTime} />
        <p className="m-0 text-xs leading-5 text-card-foreground">
          {defaultVerdict(item, summary)}
        </p>
        <EvidenceFiles files={item.node.files} />
        {item.node.evidence && <EvidenceBlock evidence={item.node.evidence} />}
        {isRootCause && onAction && <EvidenceActions cause={item.node} onAction={onAction} />}
      </div>
    </motion.div>
  );
}
