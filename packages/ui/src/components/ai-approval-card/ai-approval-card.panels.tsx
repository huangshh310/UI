"use client";

/**
 * AiApprovalCard 的变形面板：待决卡片与已解决行在同一容器内交叉淡入淡出，
 * 待决面板决议后保留在 DOM 中以支持反向变形，但视觉与辅助树上隐藏。
 */
import { cn } from "@matt-ui/utils";
import { CountdownChip, ExpiredChip } from "./ai-approval-card.countdown.js";
import { ApprovalFooter, ApprovalHeader, ApprovalPendingBody } from "./ai-approval-card.pending.js";
import { ApprovalDecisionCard } from "./ai-approval-card.parts.js";
import type {
  AiApprovalCardProps,
  ApprovalCardConfig,
  ApprovalDecisionState,
} from "./ai-approval-card.types.js";

export const ApprovalCountdownBadge = ({
  countdown,
  remaining,
  expired,
  hovered,
  expiredLabel,
}: {
  countdown?: number;
  remaining: number;
  expired: boolean;
  hovered: boolean;
  expiredLabel: string;
}) => {
  if (countdown === undefined) return null;
  if (expired) return <ExpiredChip label={expiredLabel} />;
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
        riskLabel={cfg.labels.risk(cfg.riskLevel)}
        compact={compact}
        countdown={countdown}
      />
      <ApprovalPendingBody props={props} cfg={cfg} state={state} disabled={disabled} />
      <ApprovalFooter
        impact={cfg.impact}
        riskLevel={cfg.riskLevel}
        compact={compact}
        disabled={disabled}
        loading={cfg.loading}
        labels={cfg.labels}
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
      "w-full transition-opacity duration-(--ui-duration-slow) motion-reduce:transition-none",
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
      labels={cfg.labels}
      onReset={state.reset}
    />
  </div>
);

/** 变形双面板：待决面板与已解决行在同一容器内交叉过渡 */
export const ApprovalPanels = (panelProps: ApprovalPanelsProps) => (
  <>
    <PendingPanel {...panelProps} />
    {!panelProps.pending && <DecisionRow {...panelProps} />}
    <style>{FADE_IN_KEYFRAMES}</style>
  </>
);
