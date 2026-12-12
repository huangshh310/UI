// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AiApprovalCard：人机协同（Human-in-the-Loop）敏感动作审批与护栏确认卡片。
 * 待决态提供倒计时（hover 暂停）与快捷键提示；批准/拒绝后整张卡片
 * 平滑变形收缩为一行高的已解决行，可从「重审」还原并重新倒计时。
 */

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  Check,
  Clock,
  Copy,
  Pause,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  X,
} from "lucide-react";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";

export const approvalCardVariants = cva(
  "flex w-full flex-col overflow-hidden rounded-[22px] border border-solid border-border/85 bg-card text-card-foreground shadow-[0_14px_38px_-18px_rgba(15,23,42,0.18),0_1px_3px_rgba(15,23,42,0.05)] dark:border-white/12 dark:shadow-[0_20px_48px_-20px_rgba(0,0,0,0.72)]",
  {
    variants: {
      variant: {
        card: "",
        compact: "rounded-2xl",
      },
    },
    defaultVariants: {
      variant: "card",
    },
  },
);

export const APPROVAL_DEFAULT_OPTIONS: AiApprovalOption[] = [
  { id: "once", label: "单次授权并记录审计日志", description: "仅对本次 Agent 调用生效。" },
  {
    id: "session",
    label: "当前会话内自动放行同类命令",
    description: "会话结束后自动回收权限。",
  },
];

export const APPROVAL_RISK_META: Record<
  AiApprovalRisk,
  { label: string; dotClass: string; badgeClass: string; iconWrapClass: string }
> = {
  low: {
    label: "低风险",
    dotClass: "bg-emerald-600 dark:bg-emerald-400",
    badgeClass: "bg-emerald-500/12 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200",
    iconWrapClass:
      "bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  },
  medium: {
    label: "需确认",
    dotClass: "bg-amber-600 dark:bg-amber-400",
    badgeClass: "bg-amber-500/12 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200",
    iconWrapClass: "bg-amber-500/10 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  },
  high: {
    label: "高危操作",
    dotClass: "bg-rose-600 dark:bg-rose-400",
    badgeClass: "bg-rose-500/12 text-rose-800 dark:bg-rose-500/15 dark:text-rose-200",
    iconWrapClass: "bg-rose-500/10 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  },
};
export type AiApprovalRisk = "low" | "medium" | "high";
export type AiApprovalCardVariant = "card" | "compact";
export type AiApprovalDecision = "pending" | "approved" | "rejected";

export interface AiApprovalOption {
  id: string;
  label: string;
  description?: string;
}

/** 审批预览中的一行键值信息 */
export interface AiApprovalDetail {
  label: string;
  value: ReactNode;
}

export interface AiApprovalCardProps {
  /** 审批主标题 */
  title: string;
  /** 补充背景说明 */
  description?: string;
  /** 发起请求的智能体或工具来源 */
  agentName?: string;
  /** 命令执行工作目录 */
  workingDir?: string;
  /** 影响范围说明（显示在底部左栏） */
  impact?: string;
  /** 待执行的终端命令或目标摘要 */
  command?: string;
  /** 风险等级 */
  riskLevel?: AiApprovalRisk;
  /** 密度与布局变体 */
  variant?: AiApprovalCardVariant;
  /** 受控审批状态（传入时交由外部决定是否进入已批准/已拒绝态） */
  decision?: AiApprovalDecision;
  /** 是否禁用操作（例如流式生成中或审批提交中） */
  disabled?: boolean;
  /** 已决定状态下是否显示“重审”按钮，默认 true */
  allowReset?: boolean;
  /** 授权策略可选项 */
  options?: AiApprovalOption[];
  /** 审批预览中的键值信息（主题、时间、收件人等） */
  details?: AiApprovalDetail[];
  /** 是否显示「始终允许」复选框，默认 false */
  allowAlways?: boolean;
  /** 受控的「始终允许」状态 */
  always?: boolean;
  /** 非受控的初始「始终允许」状态 */
  defaultAlways?: boolean;
  /** 「始终允许」复选框文案 */
  alwaysLabel?: string;
  /** 「始终允许」状态变化回调 */
  onAlwaysChange?: (always: boolean) => void;
  /** 批准回调 */
  onApprove?: (selectedOptionId: string) => void;
  /** 拒绝回调 */
  onReject?: () => void;
  /** 重审回调 */
  onReset?: () => void;
  /** 审批倒计时秒数；传入后顶部显示递减计时，hover 暂停，归零进入过期禁用态 */
  countdown?: number;
  /** 倒计时归零时触发 */
  onExpire?: () => void;
  /** 自定义类名 */
  className?: string;
}

/** 默认值解析后的稳定配置 */
export interface ApprovalCardConfig {
  description: string;
  command?: string;
  riskLevel: AiApprovalRisk;
  variant: AiApprovalCardVariant;
  impact?: string;
  disabled: boolean;
  allowReset: boolean;
  options: AiApprovalOption[];
  details: AiApprovalDetail[];
  allowAlways: boolean;
  alwaysLabel: string;
}

/** 审批决策状态机返回值 */
export interface ApprovalDecisionState {
  selectedId: string;
  setSelectedId: (id: string) => void;
  decision: AiApprovalDecision;
  always: boolean;
  setAlways: (next: boolean) => void;
  reset: () => void;
  reject: () => void;
  approve: () => void;
}
const RADIUS = 7;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const RingTrack = () => (
  <circle
    cx="9"
    cy="9"
    r={RADIUS}
    fill="none"
    strokeWidth="2"
    className="stroke-border/70 dark:stroke-white/15"
  />
);

const RingProgress = ({ ratio }: { ratio: number }) => (
  <circle
    cx="9"
    cy="9"
    r={RADIUS}
    fill="none"
    strokeWidth="2"
    strokeLinecap="round"
    strokeDasharray={CIRCUMFERENCE}
    strokeDashoffset={CIRCUMFERENCE * (1 - ratio)}
    className="stroke-amber-600 transition-[stroke-dashoffset] duration-300 ease-linear motion-reduce:transition-none dark:stroke-amber-400"
  />
);

const CountdownText = ({ remaining }: { remaining: number }) => (
  <span className="font-mono text-[11px] font-medium leading-none tabular-nums">
    {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}
  </span>
);

const PauseMark = ({ paused }: { paused: boolean }) => (
  <Pause
    aria-hidden="true"
    className={cn(
      "size-3 transition-opacity duration-150 motion-reduce:transition-none",
      paused ? "opacity-100" : "opacity-0",
    )}
  />
);

const CountdownChip = ({
  remaining,
  total,
  paused,
}: {
  remaining: number;
  total: number;
  paused: boolean;
}) => (
  <span
    data-slot="ai-approval-countdown"
    data-paused={paused || undefined}
    className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2 py-1 text-muted-foreground"
  >
    <svg aria-hidden="true" viewBox="0 0 18 18" className="size-4 -rotate-90">
      <RingTrack />
      <RingProgress ratio={total > 0 ? remaining / total : 0} />
    </svg>
    <CountdownText remaining={remaining} />
    <PauseMark paused={paused} />
  </span>
);

/** 倒计时归零后的过期徽标 */
const ExpiredChip = () => (
  <span
    data-slot="ai-approval-countdown"
    data-expired="true"
    className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-1 text-muted-foreground"
  >
    <Clock aria-hidden="true" className="size-3" />
    <span className="text-[11px] font-medium leading-none">已过期</span>
  </span>
);
/**
 * 倒计时：interval 回调里维护剩余秒数（每次减一并据此推算冻结/恢复语义），
 * hover 暂停即停止计时；归零触发 onExpire。
 * 重审或配置变化以渲染期比较重置，副作用里不做同步 setState。
 */
const useCountdown = ({
  countdown,
  decision,
  paused,
  onExpire,
}: {
  countdown?: number;
  decision: AiApprovalDecision;
  paused: boolean;
  onExpire?: () => void;
}) => {
  const enabled = countdown !== undefined;
  const [session, setSession] = useState({
    countdown,
    decision,
    remaining: countdown ?? 0,
  });
  const expireRef = useRef(onExpire);
  useEffect(() => {
    expireRef.current = onExpire;
  }, [onExpire]);

  if (
    session.countdown !== countdown ||
    (decision === "pending" && session.decision !== "pending")
  ) {
    setSession({ countdown, decision, remaining: countdown ?? 0 });
  } else if (session.decision !== decision) {
    setSession({ ...session, decision });
  }
  const finished = session.remaining <= 0;

  useEffect(() => {
    if (!enabled || decision !== "pending" || finished || paused) return;
    let lastAt = Date.now();
    const timer = setInterval(() => {
      const nowAt = Date.now();
      const delta = Math.floor((nowAt - lastAt) / 1000);
      if (delta <= 0) return;
      lastAt = nowAt;
      setSession((prev) => {
        const next = Math.max(0, prev.remaining - delta);
        if (next === prev.remaining) return prev;
        if (next <= 0) expireRef.current?.();
        return { ...prev, remaining: next };
      });
    }, 250);
    return () => clearInterval(timer);
  }, [enabled, decision, paused, finished]);

  return { enabled, remaining: session.remaining, expired: enabled && finished };
};

/** 容器高度动画：ResizeObserver 跟随当前可见内容高度，切换时平滑变形 */
const useMorphedHeight = (
  contentRef: React.RefObject<HTMLDivElement | null>,
  activeKey: string,
) => {
  const [measure, setMeasure] = useState<{ key: string; height?: number }>({ key: "" });
  useEffect(() => {
    const node = contentRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const read = () => {
      const next = node.getBoundingClientRect().height;
      setMeasure((prev) =>
        prev.key === activeKey && prev.height !== undefined && Math.abs(prev.height - next) < 0.5
          ? prev
          : { key: activeKey, height: next },
      );
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(node);
    return () => observer.disconnect();
  }, [contentRef, activeKey]);
  // jsdom 等无布局环境下高度量出来为 0，此时回退 auto 不影响功能
  const height = measure.key === activeKey ? measure.height : undefined;
  return height !== undefined && height > 0 ? height : undefined;
};
const ApprovalCountdownBadge = ({
  countdown,
  remaining,
  expired,
  hovered,
}: {
  countdown?: number;
  remaining: number;
  expired: boolean;
  hovered: boolean;
}) => {
  if (countdown === undefined) return null;
  if (expired) return <ExpiredChip />;
  return <CountdownChip remaining={remaining} total={countdown} paused={hovered} />;
};

const ApprovalPendingCard = ({
  props,
  cfg,
  state,
  countdown,
  disabled,
  onHoverChange,
}: {
  props: AiApprovalCardProps;
  cfg: ApprovalCardConfig;
  state: ApprovalDecisionState;
  countdown: React.ReactNode;
  disabled: boolean;
  onHoverChange: (hovered: boolean) => void;
}) => {
  const compact = cfg.variant === "compact";
  return (
    <div onMouseEnter={() => onHoverChange(true)} onMouseLeave={() => onHoverChange(false)}>
      <ApprovalHeader
        title={props.title}
        description={cfg.description}
        agentName={props.agentName}
        riskLevel={cfg.riskLevel}
        compact={compact}
        countdown={countdown}
      />
      <ApprovalPendingBody props={props} cfg={cfg} state={state} disabled={disabled} />
      <ApprovalFooter
        impact={cfg.impact}
        riskLevel={cfg.riskLevel}
        compact={compact}
        disabled={disabled}
        onReject={state.reject}
        onApprove={state.approve}
      />
    </div>
  );
};

const FADE_IN_KEYFRAMES =
  "@keyframes ai-approval-fade-in{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:translateY(0)}}";

interface ApprovalPanelsProps {
  props: AiApprovalCardProps;
  cfg: ApprovalCardConfig;
  state: ApprovalDecisionState;
  countdownChip: React.ReactNode;
  disabled: boolean;
  pending: boolean;
  selectedLabel: string;
  onHoverChange: (hovered: boolean) => void;
  pendingRef: React.RefObject<HTMLDivElement | null>;
  decisionRef: React.RefObject<HTMLDivElement | null>;
}

/** 待决面板：决议后留在 DOM 中视觉隐藏，以支持反向变形 */
const PendingPanel = ({
  props,
  cfg,
  state,
  countdownChip,
  disabled,
  pending,
  onHoverChange,
  pendingRef,
}: ApprovalPanelsProps) => (
  <div
    ref={pendingRef}
    aria-hidden={!pending || undefined}
    className={cn(
      "w-full transition-opacity duration-300 motion-reduce:transition-none",
      pending ? "opacity-100" : "pointer-events-none invisible absolute inset-x-0 top-0 opacity-0",
    )}
  >
    <ApprovalPendingCard
      props={props}
      cfg={cfg}
      state={state}
      countdown={countdownChip}
      disabled={disabled}
      onHoverChange={onHoverChange}
    />
  </div>
);

/** 已解决行：批准/拒绝后收缩变形为一行高 */
const DecisionRow = ({ props, cfg, state, selectedLabel, decisionRef }: ApprovalPanelsProps) => (
  <div
    ref={decisionRef}
    className="w-full motion-safe:animate-[ai-approval-fade-in_320ms_ease-out] motion-reduce:animate-none"
  >
    <ApprovalDecisionCard
      decision={state.decision === "rejected" ? "rejected" : "approved"}
      title={props.title}
      optionLabel={selectedLabel}
      allowReset={cfg.allowReset}
      disabled={cfg.disabled}
      onReset={state.reset}
    />
  </div>
);

/** 变形双面板：待决面板与已解决行在同一容器内交叉过渡 */
const ApprovalPanels = (panelProps: ApprovalPanelsProps) => (
  <>
    <PendingPanel {...panelProps} />
    {!panelProps.pending && <DecisionRow {...panelProps} />}
    <style>{FADE_IN_KEYFRAMES}</style>
  </>
);
const APPROVAL_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

const CMD_OPERATORS = new Set(["&&", "||", "|", ";", ">", ">>"]);

const classifyCmdToken = (token: string, expectCmd: boolean): string => {
  if (CMD_OPERATORS.has(token)) return "font-semibold text-emerald-700 dark:text-emerald-400";
  if (expectCmd) return "font-semibold text-foreground";
  if (token.startsWith("-")) return "text-amber-700 dark:text-amber-300";
  if (/^["'].*["']$/.test(token)) return "text-emerald-700 dark:text-emerald-300";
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

const TerminalCopyButton = ({ copied, onCopy }: { copied: boolean; onCopy: () => void }) => (
  <button
    type="button"
    aria-label={copied ? "已复制命令" : "复制命令"}
    onClick={onCopy}
    className={cn(
      "inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-solid border-transparent bg-transparent px-1.5 font-sans text-[11px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
      APPROVAL_FOCUS_RING,
    )}
  >
    {copied ? (
      <Check aria-hidden="true" className="size-3 text-emerald-600 dark:text-emerald-400" />
    ) : (
      <Copy aria-hidden="true" className="size-3" />
    )}
    <span>{copied ? "已复制" : "复制"}</span>
  </button>
);

const ApprovalCommandTerminal = ({
  command,
  workingDir,
}: {
  command?: string;
  workingDir?: string;
}) => {
  const { copied, copy } = useCopyCommand(command ?? "");
  if (!command && !workingDir) return null;
  return (
    <div className="overflow-hidden rounded-xl border border-solid border-border/80 bg-secondary/55 text-foreground dark:border-white/10 dark:bg-zinc-950">
      <div
        className={cn(
          "flex items-center justify-between gap-2 px-3.5 py-2",
          command && "border-b border-solid border-border/60 dark:border-white/8",
        )}
      >
        <div className="flex min-w-0 items-center gap-2 font-mono text-[11px] text-muted-foreground">
          <Terminal aria-hidden="true" className="size-3 shrink-0 text-foreground/70" />
          <span className="truncate">{workingDir ?? "shell"}</span>
        </div>
        {command && <TerminalCopyButton copied={copied} onCopy={copy} />}
      </div>
      {command && (
        <div
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          className="overflow-x-auto px-3.5 py-2.5 outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset"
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

const ApprovalOptionList = ({
  options,
  selectedId,
  disabled,
  onSelect,
}: {
  options: AiApprovalOption[];
  selectedId: string;
  disabled?: boolean;
  onSelect: (id: string) => void;
}) => (
  <div className="flex flex-col gap-2">
    {options.map((opt) => {
      const active = opt.id === selectedId;
      return (
        <button
          key={opt.id}
          type="button"
          aria-pressed={active}
          disabled={disabled}
          onClick={() => onSelect(opt.id)}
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
              active ? "border-foreground bg-foreground text-background" : "border-input bg-card",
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
    })}
  </div>
);

const DecisionBadge = ({ approved }: { approved: boolean }) => (
  <span
    aria-hidden="true"
    className={cn(
      "inline-flex size-5 shrink-0 items-center justify-center rounded-full",
      approved
        ? "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
        : "bg-muted text-muted-foreground",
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
  onReset: () => void;
}

const ApprovalDecisionCard = (p: ApprovalDecisionCardProps) => {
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
          {approved ? "已批准执行" : "已拒绝执行"} · 刚刚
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
          <span>重审</span>
        </button>
      )}
    </div>
  );
};
/** 像素风四芒星装饰：多层小方块叠出像素感，颜色沿用语义色 */
const PixelSparkle = ({ className }: { className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
    <rect x="10" y="0" width="4" height="6" fill="currentColor" />
    <rect x="10" y="18" width="4" height="6" fill="currentColor" />
    <rect x="0" y="10" width="6" height="4" fill="currentColor" />
    <rect x="18" y="10" width="6" height="4" fill="currentColor" />
    <rect x="8" y="8" width="8" height="8" fill="currentColor" />
    <rect x="10" y="10" width="4" height="4" fill="currentColor" opacity="0.55" />
  </svg>
);

const SPARKLE_CLASS: Record<AiApprovalRisk, string> = {
  low: "text-emerald-600 dark:text-emerald-400",
  medium: "text-amber-600 dark:text-amber-400",
  high: "text-rose-600 dark:text-rose-400",
};

const KbdHint = ({ children }: { children: string }) => (
  <kbd className="ml-1 inline-flex h-4 min-w-4 select-none items-center justify-center rounded border border-solid border-border/60 bg-muted px-1 font-sans text-[9px] font-medium leading-none text-muted-foreground dark:border-white/12">
    {children}
  </kbd>
);

const ApprovalRiskBadge = ({ riskLevel }: { riskLevel: AiApprovalRisk }) => {
  const risk = APPROVAL_RISK_META[riskLevel];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
        risk.badgeClass,
      )}
    >
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", risk.dotClass)} />
      <span>{risk.label}</span>
    </span>
  );
};

const ApprovalHeaderTitle = ({
  title,
  riskLevel,
}: {
  title: string;
  riskLevel: AiApprovalRisk;
}) => (
  <div className="flex flex-wrap items-center gap-2">
    <PixelSparkle
      className={cn(
        "size-3 shrink-0 motion-safe:animate-pulse motion-reduce:animate-none",
        SPARKLE_CLASS[riskLevel],
      )}
    />
    <p className="m-0 text-[13px] font-semibold tracking-tight text-foreground">{title}</p>
    <ApprovalRiskBadge riskLevel={riskLevel} />
  </div>
);

/** 风险等级图标：图标随等级切换（高警示、低盾牌、其余终端），底色走语义色板 */
const ApprovalRiskIcon = ({ riskLevel }: { riskLevel: AiApprovalRisk }) => {
  const risk = APPROVAL_RISK_META[riskLevel];
  const RiskIcon =
    riskLevel === "high" ? ShieldAlert : riskLevel === "low" ? ShieldCheck : Terminal;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg",
        risk.iconWrapClass,
      )}
    >
      <RiskIcon className="size-3.5" />
    </span>
  );
};

const ApprovalHeader = ({
  title,
  description,
  agentName,
  riskLevel,
  compact,
  countdown,
}: {
  title: string;
  description: string;
  agentName?: string;
  riskLevel: AiApprovalRisk;
  compact: boolean;
  countdown?: React.ReactNode;
}) => {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-3",
        compact ? "px-3.5 pt-3 pb-1" : "px-4 pt-4 pb-1",
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <ApprovalRiskIcon riskLevel={riskLevel} />
        <div className="min-w-0 flex-1">
          <ApprovalHeaderTitle title={title} riskLevel={riskLevel} />
          <p className="m-0 mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        {countdown}
        {agentName && (
          <span className="inline-flex shrink-0 rounded-md bg-secondary px-2 py-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
            {agentName}
          </span>
        )}
      </div>
    </div>
  );
};

const ApprovalFooterActions = ({
  riskLevel,
  disabled,
  onReject,
  onApprove,
}: {
  riskLevel: AiApprovalRisk;
  disabled?: boolean;
  onReject: () => void;
  onApprove: () => void;
}) => (
  <div className="flex items-center gap-2">
    <Button
      size="sm"
      variant="outline"
      className="h-8 rounded-lg gap-1.5"
      disabled={disabled}
      onClick={onReject}
    >
      <X aria-hidden="true" className="size-3.5" />
      <span>拒绝</span>
      <KbdHint>⌘D</KbdHint>
    </Button>
    <Button
      size="sm"
      variant={riskLevel === "high" ? "destructive" : "primary"}
      className={cn(
        "h-8 rounded-lg gap-1.5",
        riskLevel !== "high" && "bg-foreground text-background hover:bg-foreground/90",
      )}
      disabled={disabled}
      onClick={onApprove}
    >
      <Check aria-hidden="true" className="size-3.5" />
      <span>批准执行</span>
      <KbdHint>⌘A</KbdHint>
    </Button>
  </div>
);

const ApprovalFooter = ({
  impact,
  riskLevel,
  compact,
  disabled,
  onReject,
  onApprove,
}: {
  impact?: string;
  riskLevel: AiApprovalRisk;
  compact: boolean;
  disabled?: boolean;
  onReject: () => void;
  onApprove: () => void;
}) => (
  <div
    className={cn(
      "flex flex-wrap items-center gap-2.5",
      impact ? "justify-between" : "justify-end",
      compact ? "px-3.5 pt-1 pb-3" : "px-4 pt-1 pb-4",
    )}
  >
    {impact && (
      <div className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
        <ShieldCheck aria-hidden="true" className="size-3.5 shrink-0 text-foreground/70" />
        <span className="truncate font-mono text-[11px] tabular-nums">{impact}</span>
      </div>
    )}
    <ApprovalFooterActions
      riskLevel={riskLevel}
      disabled={disabled}
      onReject={onReject}
      onApprove={onApprove}
    />
  </div>
);

const ApprovalDetails = ({ details }: { details: AiApprovalDetail[] }) => (
  <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 rounded-xl border border-solid border-border/70 bg-secondary/35 px-3.5 py-2.5 dark:border-white/8 dark:bg-white/[0.025]">
    {details.map((detail) => (
      <div key={detail.label} className="contents">
        <dt className="m-0 text-[10px] font-medium text-muted-foreground">{detail.label}</dt>
        <dd className="m-0 min-w-0 truncate text-[11px] text-foreground">{detail.value}</dd>
      </div>
    ))}
  </dl>
);

const ApprovalAlwaysToggle = ({
  checked,
  label,
  disabled,
  onChange,
}: {
  checked: boolean;
  label: string;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) => (
  <label className="inline-flex cursor-pointer items-center gap-2 self-start text-[11px] text-muted-foreground">
    <input
      type="checkbox"
      checked={checked}
      disabled={disabled}
      onChange={(event) => onChange(event.target.checked)}
      className="size-3.5 cursor-pointer accent-foreground disabled:cursor-not-allowed"
    />
    {label}
  </label>
);

/** 待决卡正文：命令终端、预览键值、授权策略与始终允许开关 */
const ApprovalPendingBody = ({
  props,
  cfg,
  state,
  disabled,
}: {
  props: AiApprovalCardProps;
  cfg: ApprovalCardConfig;
  state: ApprovalDecisionState;
  disabled: boolean;
}) => {
  const compact = cfg.variant === "compact";
  return (
    <div className={cn("flex flex-col", compact ? "gap-2.5 p-3.5" : "gap-3.5 p-4")}>
      <ApprovalCommandTerminal command={cfg.command} workingDir={props.workingDir} />
      {cfg.details.length > 0 && <ApprovalDetails details={cfg.details} />}
      <ApprovalOptionList
        options={cfg.options}
        selectedId={state.selectedId}
        disabled={disabled}
        onSelect={state.setSelectedId}
      />
      {cfg.allowAlways && (
        <ApprovalAlwaysToggle
          checked={state.always}
          label={cfg.alwaysLabel}
          disabled={disabled}
          onChange={state.setAlways}
        />
      )}
    </div>
  );
};
const resolveApprovalDefaults = (props: AiApprovalCardProps): ApprovalCardConfig => ({
  description: props.description ?? "Agent 请求执行受保护指令，请确认授权范围。",
  command: props.command,
  riskLevel: props.riskLevel ?? "medium",
  variant: props.variant ?? "card",
  impact: props.impact,
  disabled: Boolean(props.disabled),
  allowReset: props.allowReset ?? true,
  options: props.options ?? APPROVAL_DEFAULT_OPTIONS,
  details: props.details ?? [],
  allowAlways: props.allowAlways ?? false,
  alwaysLabel: props.alwaysLabel ?? "始终允许此操作",
});

const useApprovalDecision = (
  props: AiApprovalCardProps,
  initialId: string,
  expired: boolean,
): ApprovalDecisionState => {
  const [selectedId, setSelectedId] = useState(initialId);
  const [innerAlways, setInnerAlways] = useState(props.defaultAlways ?? false);
  const [internalDecision, setInternalDecision] = useState<AiApprovalDecision>("pending");
  const decision = props.decision ?? internalDecision;
  const always = props.always ?? innerAlways;
  const blocked = Boolean(props.disabled) || expired;
  const setAlways = (next: boolean) => {
    if (props.always === undefined) setInnerAlways(next);
    props.onAlwaysChange?.(next);
  };
  const reject = useCallback(() => {
    if (blocked) return;
    if (props.decision === undefined) setInternalDecision("rejected");
    props.onReject?.();
  }, [props, blocked]);
  const approve = useCallback(() => {
    if (blocked) return;
    if (props.decision === undefined) setInternalDecision("approved");
    props.onApprove?.(selectedId);
  }, [props, blocked, selectedId]);
  const reset = useCallback(() => {
    if (blocked) return;
    if (props.decision === undefined) setInternalDecision("pending");
    props.onReset?.();
  }, [props, blocked]);
  return { selectedId, setSelectedId, decision, always, setAlways, reset, reject, approve };
};

/** ⌘A 批准 / ⌘D 拒绝快捷键：仅待决、未过期时生效（approve/reject 内部再兜底） */
const useApprovalShortcuts = (enabled: boolean, approve: () => void, reject: () => void) => {
  useEffect(() => {
    if (!enabled) return;
    const onKeydown = (event: KeyboardEvent) => {
      if (!event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key.toLowerCase();
      if (key === "a") {
        event.preventDefault();
        approve();
      } else if (key === "d") {
        event.preventDefault();
        reject();
      }
    };
    window.addEventListener("keydown", onKeydown);
    return () => window.removeEventListener("keydown", onKeydown);
  }, [approve, reject, enabled]);
};

/** 卡片状态编排：决策状态机、倒计时、hover 暂停与快捷键的装配 */
const useApprovalCardState = (props: AiApprovalCardProps, cfg: ApprovalCardConfig) => {
  const [hovered, setHovered] = useState(false);
  // 决策状态机需感知过期以拦截操作，先用渲染期 prev 比较同步过期状态
  const [expiredState, setExpiredState] = useState(false);
  const state = useApprovalDecision(props, cfg.options[0]?.id ?? "once", expiredState);
  const countdownState = useCountdown({
    countdown: props.countdown,
    decision: state.decision,
    paused: hovered,
    onExpire: props.onExpire,
  });
  const expired = countdownState.expired;
  if (expired !== expiredState) setExpiredState(expired);
  const disabled = cfg.disabled || expired;
  const pending = state.decision === "pending";
  useApprovalShortcuts(pending && !disabled, state.approve, state.reject);
  return { state, countdownState, expired, disabled, pending, hovered, setHovered };
};

export const AiApprovalCard = (props: AiApprovalCardProps) => {
  const cfg = resolveApprovalDefaults(props);
  const { state, countdownState, expired, disabled, pending, hovered, setHovered } =
    useApprovalCardState(props, cfg);
  const pendingRef = useRef<HTMLDivElement>(null);
  const decisionRef = useRef<HTMLDivElement>(null);
  const selectedLabel = cfg.options.find((o) => o.id === state.selectedId)?.label ?? "";
  const activeHeight = useMorphedHeight(pending ? pendingRef : decisionRef, state.decision);

  return (
    <div
      data-slot="ai-approval-card"
      data-risk={cfg.riskLevel}
      data-variant={cfg.variant}
      data-decision={state.decision}
      data-expired={expired || undefined}
      className={cn(
        approvalCardVariants({ variant: cfg.variant }),
        "relative transition-[height] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        expired && "opacity-75 saturate-50",
        props.className,
      )}
      style={{ height: activeHeight }}
    >
      <ApprovalPanels
        props={props}
        cfg={cfg}
        state={state}
        countdownChip={
          <ApprovalCountdownBadge
            countdown={props.countdown}
            remaining={countdownState.remaining}
            expired={expired}
            hovered={hovered}
          />
        }
        disabled={disabled}
        pending={pending}
        selectedLabel={selectedLabel}
        onHoverChange={setHovered}
        pendingRef={pendingRef}
        decisionRef={decisionRef}
      />
    </div>
  );
};
