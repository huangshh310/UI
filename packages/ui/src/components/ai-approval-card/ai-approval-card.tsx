"use client";

/**
 * AiApprovalCard：人机协同（Human-in-the-Loop）敏感动作审批与护栏确认卡片。
 * 待决态提供倒计时（hover 暂停）与快捷键提示；批准/拒绝后整张卡片
 * 平滑变形收缩为一行高的已解决行，可从「重审」还原并重新倒计时。
 */
import { cn } from "@matt-ui/utils";
import { useCallback, useEffect, useRef, useState } from "react";
import { ApprovalCountdownBadge, ApprovalPanels } from "./ai-approval-card.panels.js";
import type {
  AiApprovalCardProps,
  AiApprovalDecision,
  ApprovalCardConfig,
  ApprovalDecisionState,
} from "./ai-approval-card.types.js";
import { useCountdown, useMorphedHeight } from "./ai-approval-card.hooks.js";
import { APPROVAL_DEFAULT_OPTIONS, approvalCardVariants } from "./ai-approval-card.variants.js";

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
