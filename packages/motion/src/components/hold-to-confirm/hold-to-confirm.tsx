"use client";

/**
 * HoldToConfirm：C 端触感长按蓄力确认按钮，
 * 支持指针与键盘 Space/Enter 蓄力，松手、移出、触摸取消或失焦时立即回弹防误触。
 */
import { cn } from "@matt-ui/utils";
import { Check, RotateCcw } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  DEFAULT_HOLD_TO_CONFIRM_LABELS,
  HOLD_BUTTON_BASE,
  HOLD_RADIUS_CLASSES,
  HOLD_SIZE_CLASSES,
  HOLD_SOLID_FILL_CLASS,
  HOLD_TONE_CONFIG,
  HOLD_VARIANT_CLASSES,
  RESET_BUTTON_CLASSES,
} from "./hold-to-confirm.variants.js";
import type {
  HoldToConfirmLabels,
  HoldToConfirmProps,
  HoldToConfirmRadius,
  HoldToConfirmSize,
  HoldToConfirmTone,
  HoldToConfirmVariant,
} from "./hold-to-confirm.types.js";

const DEFAULTS = {
  holdDurationMs: 900,
  tone: "primary",
  variant: "surface",
  size: "md",
  radius: "pill",
  showReset: true,
  disabled: false,
} as const;

const HoldFill = ({
  holding,
  tone,
  variant,
  holdDurationMs,
  reduced,
}: {
  holding: boolean;
  tone: HoldToConfirmTone;
  variant: HoldToConfirmVariant;
  holdDurationMs: number;
  reduced: boolean | null;
}) => (
  <motion.span
    aria-hidden="true"
    initial={false}
    animate={{ width: holding ? "100%" : "0%" }}
    transition={{
      duration: reduced ? 0 : holding ? holdDurationMs / 1000 : 0.18,
      ease: holding ? "linear" : "easeOut",
    }}
    className={cn(
      "pointer-events-none absolute inset-y-0 left-0",
      variant === "solid" ? HOLD_SOLID_FILL_CLASS : HOLD_TONE_CONFIG[tone].fill,
    )}
  />
);

interface HoldButtonProps {
  holding: boolean;
  confirmed: boolean;
  disabled: boolean;
  tone: HoldToConfirmTone;
  variant: HoldToConfirmVariant;
  size: HoldToConfirmSize;
  radius: HoldToConfirmRadius;
  icon?: ReactNode;
  labels: HoldToConfirmLabels;
  holdDurationMs: number;
  reduced: boolean | null;
  onStart: () => void;
  onCancel: () => void;
}

const isActivateKey = (key: string) => key === " " || key === "Enter";

const resolveHoldButtonClass = (p: HoldButtonProps) => {
  const toneTokens = HOLD_TONE_CONFIG[p.tone];
  return cn(
    HOLD_BUTTON_BASE,
    HOLD_SIZE_CLASSES[p.size],
    HOLD_RADIUS_CLASSES[p.radius],
    p.holding && "scale-[0.985] motion-reduce:scale-100",
    p.confirmed
      ? toneTokens.confirmed
      : cn(
          HOLD_VARIANT_CLASSES[p.variant],
          p.holding && p.variant !== "solid" && toneTokens.activeBorder,
        ),
  );
};

const HoldButton = (p: HoldButtonProps) => {
  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!isActivateKey(e.key)) return;
    e.preventDefault();
    if (!e.repeat) p.onStart();
  };
  const handleKeyUp = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (isActivateKey(e.key)) p.onCancel();
  };

  return (
    <button
      type="button"
      disabled={p.disabled}
      onPointerDown={(e) => e.button === 0 && p.onStart()}
      onPointerUp={p.onCancel}
      onPointerLeave={p.onCancel}
      onPointerCancel={p.onCancel}
      onBlur={p.onCancel}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      className={resolveHoldButtonClass(p)}
    >
      {!p.confirmed && (
        <HoldFill
          holding={p.holding}
          tone={p.tone}
          variant={p.variant}
          holdDurationMs={p.holdDurationMs}
          reduced={p.reduced}
        />
      )}
      <span
        data-slot="hold-to-confirm-label"
        className="relative z-10 inline-flex items-center gap-1.5"
        aria-live="polite"
      >
        {p.confirmed ? <Check aria-hidden="true" /> : p.icon}
        <span>{p.confirmed ? p.labels.confirmed : p.labels.hold}</span>
      </span>
    </button>
  );
};

const ResetHoldButton = ({ label, onReset }: { label: string; onReset: () => void }) => (
  <button
    type="button"
    data-slot="hold-to-confirm-reset"
    aria-label={label}
    onClick={onReset}
    className={RESET_BUTTON_CLASSES}
  >
    <RotateCcw aria-hidden="true" className="size-3.5" />
  </button>
);

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps(props: HoldToConfirmProps) {
  const {
    labels: _labels,
    holdDurationMs: _holdDurationMs,
    tone: _tone,
    variant: _variant,
    size: _size,
    radius: _radius,
    icon: _icon,
    confirmed: _confirmed,
    defaultConfirmed: _defaultConfirmed,
    onConfirmedChange: _onConfirmedChange,
    showReset: _showReset,
    onConfirm: _onConfirm,
    onReset: _onReset,
    disabled: _disabled,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const resolveHoldProps = (p: HoldToConfirmProps) => ({
  holdDurationMs: p.holdDurationMs ?? DEFAULTS.holdDurationMs,
  tone: p.tone ?? DEFAULTS.tone,
  variant: p.variant ?? DEFAULTS.variant,
  size: p.size ?? DEFAULTS.size,
  radius: p.radius ?? DEFAULTS.radius,
  showReset: p.showReset ?? DEFAULTS.showReset,
  disabled: p.disabled ?? DEFAULTS.disabled,
});

/** 确认状态：受控时以 confirmed 为准，非受控时由内部状态维护 */
const useConfirmedState = (
  p: Pick<HoldToConfirmProps, "confirmed" | "defaultConfirmed" | "onConfirmedChange">,
) => {
  const [inner, setInner] = useState(p.defaultConfirmed ?? false);
  const confirmed = p.confirmed ?? inner;
  const setConfirmed = (next: boolean) => {
    if (p.confirmed === undefined) setInner(next);
    p.onConfirmedChange?.(next);
  };
  return [confirmed, setConfirmed] as const;
};

interface HoldControllerArgs {
  disabled: boolean;
  holdDurationMs: number;
  confirmed: boolean;
  setConfirmed: (next: boolean) => void;
  onConfirm?: (() => void) | undefined;
  onReset?: (() => void) | undefined;
}

const useHoldController = (args: HoldControllerArgs) => {
  const { disabled, holdDurationMs, confirmed } = args;
  const [holding, setHolding] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const argsRef = useRef(args);

  useEffect(() => {
    argsRef.current = args;
  });
  useEffect(() => {
    if (disabled && timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, [disabled]);
  useEffect(() => () => void (timerRef.current && clearTimeout(timerRef.current)), []);

  const effectiveHolding = !disabled && holding;
  const startHold = () => {
    if (disabled || confirmed || effectiveHolding) return;
    setHolding(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setHolding(false);
      argsRef.current.setConfirmed(true);
      argsRef.current.onConfirm?.();
    }, holdDurationMs);
  };
  const cancelHold = () => {
    if (!holding) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    setHolding(false);
  };
  const reset = () => {
    args.setConfirmed(false);
    args.onReset?.();
  };

  return { holding: effectiveHolding, reset, startHold, cancelHold };
};

export const HoldToConfirm = (inputProps: HoldToConfirmProps) => {
  const p = resolveHoldProps(inputProps);
  const reduced = useReducedMotion();
  const { labels: labelsProp } = inputProps;
  const labels = useMemo(
    () => ({ ...DEFAULT_HOLD_TO_CONFIRM_LABELS, ...labelsProp }),
    [labelsProp],
  );
  const [confirmed, setConfirmed] = useConfirmedState(inputProps);
  const { holding, reset, startHold, cancelHold } = useHoldController({
    disabled: p.disabled,
    holdDurationMs: p.holdDurationMs,
    confirmed,
    setConfirmed,
    onConfirm: inputProps.onConfirm,
    onReset: inputProps.onReset,
  });

  return (
    <div
      data-slot="hold-to-confirm"
      data-tone={p.tone}
      data-variant={p.variant}
      data-size={p.size}
      data-radius={p.radius}
      data-holding={holding ? "" : undefined}
      data-confirmed={confirmed ? "" : undefined}
      className={cn("inline-flex items-center gap-2", inputProps.className)}
      {...nativeDivProps(inputProps)}
    >
      <HoldButton
        {...p}
        labels={labels}
        icon={inputProps.icon}
        holding={holding}
        confirmed={confirmed}
        reduced={reduced}
        onStart={startHold}
        onCancel={cancelHold}
      />
      {confirmed && p.showReset && <ResetHoldButton label={labels.reset} onReset={reset} />}
    </div>
  );
};
