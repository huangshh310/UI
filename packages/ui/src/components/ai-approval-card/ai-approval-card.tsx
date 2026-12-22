"use client";

/**
 * AiApprovalCard：人机协同（Human-in-the-Loop）敏感动作审批与护栏确认卡片。
 * 审批内容（标题、命令、预览键值、授权策略）全部由使用者提供；审批状态、授权策略与「始终允许」
 * 均支持受控与非受控。待决态提供倒计时（hover 暂停）与快捷键；批准/拒绝后整张卡片
 * 平滑变形收缩为一行高的已解决行，可从「重审」还原并重新倒计时。
 */
import { cn } from "@matt-ui/utils";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCountdown, useMorphedHeight } from "./ai-approval-card.hooks.js";
import { ApprovalCountdownBadge, ApprovalPanels } from "./ai-approval-card.panels.js";
import type {
  AiApprovalCardProps,
  AiApprovalDecision,
  ApprovalCardConfig,
  ApprovalDecisionState,
} from "./ai-approval-card.types.js";
import {
  DEFAULT_AI_APPROVAL_CARD_LABELS,
  approvalCardVariants,
} from "./ai-approval-card.variants.js";

const useApprovalConfig = (props: AiApprovalCardProps): ApprovalCardConfig => {
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_APPROVAL_CARD_LABELS, ...props.labels }),
    [props.labels],
  );
  return {
    description: props.description,
    command: props.command,
    riskLevel: props.riskLevel ?? "medium",
    variant: props.variant ?? "card",
    impact: props.impact,
    disabled: Boolean(props.disabled),
    loading: Boolean(props.loading),
    allowReset: props.allowReset ?? true,
    options: props.options ?? [],
    details: props.details ?? [],
    allowAlways: props.allowAlways ?? false,
    labels,
  };
};

/** 受控 / 非受控值：传入 value 时以外部为准，变更始终回调 onChange */
function useControllable<T>(value: T | undefined, initial: T, onChange?: (next: T) => void) {
  const [inner, setInner] = useState(initial);
  const set = useCallback(
    (next: T) => {
      if (value === undefined) setInner(next);
      onChange?.(next);
    },
    [value, onChange],
  );
  return [value === undefined ? inner : value, set] as const;
}

type DecisionPair = readonly [AiApprovalDecision, (next: AiApprovalDecision) => void];

/** 审批决策动作：blocked（禁用、提交中或已过期）时拦截批准与拒绝 */
const useApprovalDecision = (
  props: AiApprovalCardProps,
  cfg: ApprovalCardConfig,
  [decision, setDecision]: DecisionPair,
  blocked: boolean,
): ApprovalDecisionState => {
  const { onOptionChange } = props;
  const [selectedId, setSelectedId] = useControllable<string | undefined>(
    props.option,
    props.defaultOption ?? cfg.options[0]?.id,
    useCallback((next?: string) => next !== undefined && onOptionChange?.(next), [onOptionChange]),
  );
  const [always, setAlways] = useControllable(
    props.always,
    props.defaultAlways ?? false,
    props.onAlwaysChange,
  );
  const { onApprove, onReject, onReset } = props;
  const reject = useCallback(() => {
    if (blocked) return;
    setDecision("rejected");
    onReject?.();
  }, [blocked, setDecision, onReject]);
  const approve = useCallback(() => {
    if (blocked) return;
    setDecision("approved");
    onApprove?.(selectedId);
  }, [blocked, setDecision, onApprove, selectedId]);
  const reset = useCallback(() => {
    if (cfg.disabled) return;
    setDecision("pending");
    onReset?.();
  }, [cfg.disabled, setDecision, onReset]);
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

/** 卡片状态编排：审批状态先于倒计时求值，过期直接参与拦截，无需渲染期同步 */
const useApprovalCardState = (props: AiApprovalCardProps, cfg: ApprovalCardConfig) => {
  const [hovered, setHovered] = useState(false);
  const decisionPair = useControllable<AiApprovalDecision>(
    props.decision,
    props.defaultDecision ?? "pending",
    props.onDecisionChange,
  );
  const countdownState = useCountdown({
    countdown: props.countdown,
    decision: decisionPair[0],
    paused: hovered,
    onExpire: props.onExpire,
  });
  const expired = countdownState.expired;
  const disabled = cfg.disabled || expired;
  const state = useApprovalDecision(props, cfg, decisionPair, disabled || cfg.loading);
  const pending = state.decision === "pending";
  useApprovalShortcuts(pending && !disabled && !cfg.loading, state.approve, state.reject);
  return { state, countdownState, expired, disabled, pending, hovered, setHovered };
};

export const AiApprovalCard = (props: AiApprovalCardProps) => {
  const cfg = useApprovalConfig(props);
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
      aria-busy={cfg.loading || undefined}
      className={cn(
        approvalCardVariants({ variant: cfg.variant }),
        "relative transition-[height] duration-(--ui-duration-slow) ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        expired && "opacity-75 saturate-50",
        props.className,
      )}
      style={{ ...props.style, height: activeHeight }}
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
            expiredLabel={cfg.labels.expired}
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
