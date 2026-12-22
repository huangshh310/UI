// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * HoldToConfirm：C 端触感长按蓄力确认按钮，
 * 支持指针与键盘 Space/Enter 蓄力，松手、移出、触摸取消或失焦时立即回弹防误触。
 */

import { cn } from "@/lib/utils";
import { Check, RotateCcw } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const HOLD_BUTTON_BASE =
  "relative inline-flex shrink-0 cursor-pointer appearance-none items-center justify-center overflow-hidden border border-solid font-sans font-medium tracking-[-0.01em] whitespace-nowrap select-none transition-[background-color,border-color,color,transform,box-shadow] duration-(--ui-duration-fast) ease-out outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0";

export const HOLD_VARIANT_CLASSES: Record<HoldToConfirmVariant, string> = {
  surface:
    "border-border bg-card text-foreground shadow-xs hover:border-foreground/22 hover:bg-accent/50 dark:bg-card/85 dark:hover:bg-accent/60",
  solid:
    "border-transparent bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_1px_2px_rgba(0,0,0,0.08)] hover:bg-primary/92 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_1px_3px_rgba(0,0,0,0.3)]",
  outline:
    "border-border bg-transparent text-foreground hover:border-foreground/22 hover:bg-accent/50",
};

export const HOLD_SIZE_CLASSES: Record<HoldToConfirmSize, string> = {
  sm: "h-9 px-3.5 text-xs",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-[15px]",
};

export const HOLD_RADIUS_CLASSES: Record<HoldToConfirmRadius, string> = {
  pill: "rounded-full",
  default: "rounded-xl",
};

export interface HoldToneTokens {
  fill: string;
  activeBorder: string;
  confirmed: string;
}

export const HOLD_TONE_CONFIG: Record<HoldToConfirmTone, HoldToneTokens> = {
  primary: {
    fill: "bg-foreground/12 dark:bg-foreground/16",
    activeBorder: "border-foreground/35 dark:border-white/32",
    confirmed:
      "border-transparent bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.1)]",
  },
  signal: {
    fill: "bg-signal/22 dark:bg-signal/28",
    activeBorder: "border-signal/60",
    confirmed:
      "border-transparent bg-signal text-signal-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_2px_10px_-2px_color-mix(in_oklab,var(--ui-signal,var(--signal))_40%,transparent)]",
  },
  destructive: {
    fill: "bg-destructive/22 dark:bg-destructive/28",
    activeBorder: "border-destructive/60",
    confirmed:
      "border-transparent bg-destructive text-destructive-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(0,0,0,0.08)]",
  },
  emerald: {
    fill: "bg-success/20 dark:bg-success/26",
    activeBorder: "border-success/60",
    confirmed:
      "border-transparent bg-success text-success-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_10px_-2px_color-mix(in_oklab,var(--ui-success)_34%,transparent)]",
  },
};

export const HOLD_SOLID_FILL_CLASS = "bg-primary-foreground/22";

export const RESET_BUTTON_CLASSES =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-solid border-border bg-card text-muted-foreground shadow-xs transition-colors hover:border-foreground/22 hover:text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid";

/** 组件内部生成的默认文案 */
export const DEFAULT_HOLD_TO_CONFIRM_LABELS: HoldToConfirmLabels = {
  hold: "长按以确认执行",
  confirmed: "已确认执行",
  reset: "重置确认状态",
};
/** 蓄力进度与确认后的语义色调 */
export type HoldToConfirmTone = "primary" | "signal" | "destructive" | "emerald";

/** 按钮底面视觉变体 */
export type HoldToConfirmVariant = "surface" | "solid" | "outline";

/** 按钮尺寸 */
export type HoldToConfirmSize = "sm" | "md" | "lg";

/** 圆角风格 */
export type HoldToConfirmRadius = "pill" | "default";

/** 组件内部生成的全部文案 */
export interface HoldToConfirmLabels {
  /** 未确认时的按住提示 */
  hold: string;
  /** 完成确认后的文案 */
  confirmed: string;
  /** 重置按钮的无障碍名称 */
  reset: string;
}

export interface HoldToConfirmProps extends Omit<ComponentProps<"div">, "children" | "onReset"> {
  /** 覆盖组件内部文案 */
  labels?: Partial<HoldToConfirmLabels>;
  /** 需要持续按住的毫秒数（默认 900ms） */
  holdDurationMs?: number;
  /** 语义色调，默认 primary */
  tone?: HoldToConfirmTone;
  /** 底面视觉变体，默认 surface */
  variant?: HoldToConfirmVariant;
  /** 按钮尺寸，默认 md */
  size?: HoldToConfirmSize;
  /** 圆角风格，默认 pill */
  radius?: HoldToConfirmRadius;
  /** 未确认状态的可选前置图标 */
  icon?: ReactNode;
  /** 受控的确认状态 */
  confirmed?: boolean;
  /** 非受控时的初始确认状态，默认 false */
  defaultConfirmed?: boolean;
  /** 确认状态变化时调用（蓄力完成为 true，点击重置为 false） */
  onConfirmedChange?: (confirmed: boolean) => void;
  /** 确认后是否显示重置按钮，默认显示 */
  showReset?: boolean;
  /** 蓄力完成时调用，执行业务动作 */
  onConfirm?: () => void;
  /** 点击重置按钮后的回调 */
  onReset?: () => void;
  /** 禁用状态 */
  disabled?: boolean;
}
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
