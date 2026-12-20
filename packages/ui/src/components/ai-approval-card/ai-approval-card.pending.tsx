"use client";

/**
 * AiApprovalCard 待决态的展示部件：头部、命令预览键值、授权选项、底部操作与倒计时徽标。
 * 交互回调由外层状态机注入，这里只负责排版。
 */
import { cn } from "@matt-ui/utils";
import { Check, ShieldAlert, ShieldCheck, Terminal, X } from "lucide-react";
import { Button } from "../button/index.js";
import { ApprovalCommandTerminal, ApprovalOptionList } from "./ai-approval-card.parts.js";
import type {
  AiApprovalCardProps,
  AiApprovalCardLabels,
  AiApprovalDetail,
  AiApprovalRisk,
  ApprovalCardConfig,
  ApprovalDecisionState,
} from "./ai-approval-card.types.js";
import { APPROVAL_RISK_META } from "./ai-approval-card.variants.js";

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
  low: "text-success",
  medium: "text-warning",
  high: "text-destructive",
};

const KbdHint = ({ children }: { children: string }) => (
  <kbd className="ml-1 inline-flex h-4 min-w-4 select-none items-center justify-center rounded border border-solid border-border/60 bg-muted px-1 font-sans text-[9px] font-medium leading-none text-muted-foreground dark:border-white/12">
    {children}
  </kbd>
);

const ApprovalRiskBadge = ({ riskLevel, label }: { riskLevel: AiApprovalRisk; label: string }) => {
  const risk = APPROVAL_RISK_META[riskLevel];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
        risk.badgeClass,
      )}
    >
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", risk.dotClass)} />
      <span>{label}</span>
    </span>
  );
};

const ApprovalHeaderTitle = ({
  title,
  riskLevel,
  riskLabel,
}: {
  title: string;
  riskLevel: AiApprovalRisk;
  riskLabel: string;
}) => (
  <div className="flex flex-wrap items-center gap-2">
    <PixelSparkle
      className={cn(
        "size-3 shrink-0 motion-safe:animate-pulse motion-reduce:animate-none",
        SPARKLE_CLASS[riskLevel],
      )}
    />
    <p className="m-0 text-[13px] font-semibold tracking-tight text-foreground">{title}</p>
    <ApprovalRiskBadge riskLevel={riskLevel} label={riskLabel} />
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

export const ApprovalHeader = ({
  title,
  description,
  agentName,
  riskLevel,
  riskLabel,
  compact,
  countdown,
}: {
  title: string;
  description?: string;
  agentName?: string;
  riskLevel: AiApprovalRisk;
  riskLabel: string;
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
          <ApprovalHeaderTitle title={title} riskLevel={riskLevel} riskLabel={riskLabel} />
          {description && (
            <p className="m-0 mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
          )}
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

interface ApprovalFooterActionsProps {
  riskLevel: AiApprovalRisk;
  disabled?: boolean;
  loading?: boolean;
  labels: AiApprovalCardLabels;
  onReject: () => void;
  onApprove: () => void;
}

const ApprovalFooterActions = ({
  riskLevel,
  disabled,
  loading,
  labels,
  onReject,
  onApprove,
}: ApprovalFooterActionsProps) => (
  <div className="flex items-center gap-2">
    <Button
      size="sm"
      variant="outline"
      className="h-8 rounded-lg gap-1.5"
      disabled={disabled}
      loading={loading}
      onClick={onReject}
    >
      <X aria-hidden="true" className="size-3.5" />
      <span>{labels.reject}</span>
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
      loading={loading}
      onClick={onApprove}
    >
      <Check aria-hidden="true" className="size-3.5" />
      <span>{labels.approve}</span>
      <KbdHint>⌘A</KbdHint>
    </Button>
  </div>
);

export const ApprovalFooter = ({
  impact,
  compact,
  ...actions
}: ApprovalFooterActionsProps & { impact?: string; compact: boolean }) => (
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
    <ApprovalFooterActions {...actions} />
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
export const ApprovalPendingBody = ({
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
      <ApprovalCommandTerminal
        command={cfg.command}
        workingDir={props.workingDir}
        labels={cfg.labels}
      />
      {cfg.details.length > 0 && <ApprovalDetails details={cfg.details} />}
      {cfg.options.length > 0 && (
        <ApprovalOptionList
          options={cfg.options}
          selectedId={state.selectedId}
          disabled={disabled}
          onSelect={state.setSelectedId}
        />
      )}
      {cfg.allowAlways && (
        <ApprovalAlwaysToggle
          checked={state.always}
          label={cfg.labels.always}
          disabled={disabled}
          onChange={state.setAlways}
        />
      )}
    </div>
  );
};
