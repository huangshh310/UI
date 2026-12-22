"use client";

/**
 * AiApprovalCard 内部子部件：微型终端命令面板、授权策略单选行与已审计结果卡。
 */
import { cn } from "@matt-ui/utils";
import { Check, Copy, RotateCcw, Terminal, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { AiApprovalCardLabels, AiApprovalOption } from "./ai-approval-card.types.js";

const APPROVAL_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

const CMD_OPERATORS = new Set(["&&", "||", "|", ";", ">", ">>"]);

const classifyCmdToken = (token: string, expectCmd: boolean): string => {
  if (CMD_OPERATORS.has(token)) return "font-semibold text-success";
  if (expectCmd) return "font-semibold text-foreground";
  if (token.startsWith("-")) return "text-warning";
  if (/^["'].*["']$/.test(token)) return "text-success";
  return "text-foreground/85";
};

const renderCommandTokens = (command: string) => {
  const parts = command.split(/(\s+)/);
  let expectCmd = true;
  return parts.map((part, idx) => {
    if (!part || /^\s+$/.test(part)) return <span key={idx}>{part}</span>;
    const cls = classifyCmdToken(part, expectCmd);
    expectCmd = CMD_OPERATORS.has(part);
    return (
      <span key={idx} className={cls}>
        {part}
      </span>
    );
  });
};

const useCopyCommand = (command: string) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );
  const copy = () => {
    navigator.clipboard?.writeText(command).catch(() => {});
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setCopied(false);
    }, 1200);
  };
  return { copied, copy };
};

const TerminalCopyButton = ({
  copied,
  labels,
  onCopy,
}: {
  copied: boolean;
  labels: AiApprovalCardLabels;
  onCopy: () => void;
}) => (
  <button
    type="button"
    aria-label={copied ? labels.copiedCommand : labels.copyCommand}
    onClick={onCopy}
    className={cn(
      "inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-solid border-transparent bg-transparent px-1.5 font-sans text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
      APPROVAL_FOCUS_RING,
    )}
  >
    {copied ? (
      <Check aria-hidden="true" className="size-3 text-success" />
    ) : (
      <Copy aria-hidden="true" className="size-3" />
    )}
    <span>{copied ? labels.copied : labels.copy}</span>
  </button>
);

export const ApprovalCommandTerminal = ({
  command,
  workingDir,
  labels,
}: {
  command?: string;
  workingDir?: string;
  labels: AiApprovalCardLabels;
}) => {
  const { copied, copy } = useCopyCommand(command ?? "");
  if (!command && !workingDir) return null;
  return (
    <div className="overflow-hidden rounded-xl border border-solid border-border/80 bg-secondary/55 text-foreground dark:border-white/10 dark:bg-background">
      <div
        className={cn(
          "flex items-center justify-between gap-2 px-3.5 py-2",
          command && "border-b border-solid border-border/60 dark:border-white/8",
        )}
      >
        <div className="flex min-w-0 items-center gap-2 font-mono text-[11px] text-muted-foreground">
          <Terminal aria-hidden="true" className="size-3 shrink-0 text-foreground/70" />
          <span className="truncate">{workingDir ?? labels.shell}</span>
        </div>
        {command && <TerminalCopyButton copied={copied} labels={labels} onCopy={copy} />}
      </div>
      {command && (
        <div
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          className="overflow-x-auto px-3.5 py-2.5 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
        >
          <div className="flex min-w-max items-center gap-2 font-mono text-xs leading-relaxed">
            <span aria-hidden="true" className="select-none font-semibold text-muted-foreground">
              $
            </span>
            <code className="whitespace-pre text-foreground">{renderCommandTokens(command)}</code>
          </div>
        </div>
      )}
    </div>
  );
};

const ApprovalOptionRow = ({
  opt,
  active,
  disabled,
  onSelect,
}: {
  opt: AiApprovalOption;
  active: boolean;
  disabled?: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    aria-pressed={active}
    disabled={disabled}
    onClick={onSelect}
    className={cn(
      "flex w-full cursor-pointer items-start gap-2.5 rounded-xl border-0 px-3.5 py-2.5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50",
      APPROVAL_FOCUS_RING,
      active ? "bg-accent text-foreground" : "bg-muted/45 text-foreground hover:bg-muted/80",
    )}
  >
    <span
      aria-hidden="true"
      className={cn(
        "mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-solid transition-colors",
        active
          ? "border-foreground bg-foreground text-background"
          : "border-transparent bg-card shadow-xs",
      )}
    >
      {active && <span className="size-1.5 rounded-full bg-current" />}
    </span>
    <div className="min-w-0 flex-1">
      <p className="m-0 text-xs font-medium leading-snug text-foreground">{opt.label}</p>
      {opt.description && (
        <p className="m-0 mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
          {opt.description}
        </p>
      )}
    </div>
  </button>
);

export const ApprovalOptionList = ({
  options,
  selectedId,
  disabled,
  onSelect,
}: {
  options: AiApprovalOption[];
  selectedId: string | undefined;
  disabled?: boolean;
  onSelect: (id: string) => void;
}) => (
  <div className="flex flex-col gap-2">
    {options.map((opt) => (
      <ApprovalOptionRow
        key={opt.id}
        opt={opt}
        active={opt.id === selectedId}
        disabled={disabled}
        onSelect={() => onSelect(opt.id)}
      />
    ))}
  </div>
);

const DecisionBadge = ({ approved }: { approved: boolean }) => (
  <span
    aria-hidden="true"
    className={cn(
      "inline-flex size-5 shrink-0 items-center justify-center rounded-full",
      approved ? "bg-success/15 text-success" : "bg-muted text-muted-foreground",
    )}
  >
    {approved ? <Check className="size-3" /> : <X className="size-3" />}
  </span>
);

interface ApprovalDecisionCardProps {
  decision: "approved" | "rejected";
  title: string;
  optionLabel: string;
  allowReset?: boolean;
  disabled?: boolean;
  labels: AiApprovalCardLabels;
  onReset: () => void;
}

export const ApprovalDecisionCard = (p: ApprovalDecisionCardProps) => {
  const approved = p.decision === "approved";
  return (
    <div
      data-slot="ai-approval-card-decision"
      data-decision={p.decision}
      className="flex w-full items-center gap-3 px-4 py-3"
    >
      <DecisionBadge approved={approved} />
      <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
        <p className="m-0 truncate text-[13px] font-semibold tracking-tight text-foreground">
          {p.title}
        </p>
        <span className="m-0 truncate text-[11px] text-muted-foreground">
          {approved ? p.labels.approved : p.labels.rejected} · {p.labels.resolvedAt}
          {p.optionLabel && ` · ${p.optionLabel}`}
        </span>
      </div>
      {p.allowReset !== false && (
        <button
          type="button"
          className={cn(
            "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg border-0 bg-transparent px-2 text-[11px] font-medium text-muted-foreground underline-offset-4 transition-colors hover:bg-accent hover:text-foreground hover:underline",
            APPROVAL_FOCUS_RING,
          )}
          disabled={p.disabled}
          onClick={p.onReset}
        >
          <RotateCcw aria-hidden="true" className="size-3" />
          <span>{p.labels.reset}</span>
        </button>
      )}
    </div>
  );
};
