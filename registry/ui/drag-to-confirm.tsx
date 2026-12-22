// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * DragToConfirm：必须把滑块拖到尽头才会确认的滑轨，用于删除、转账这类关键操作。
 *
 * 拖到九成以上松手即确认，否则滑块弹回起点；拖动过程中提示文字逐渐淡出。
 * 键盘用户可以聚焦滑块后按 Enter 或空格直接确认，这是拖动的替代方式。
 * 确认与加载结果通过播报区告知屏幕阅读器。
 */

import { cn } from "@/lib/utils";
import { ArrowRight, Check, LoaderCircle } from "lucide-react";
import {
  animate,
  motion,
  type MotionValue,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";

export const DEFAULT_DRAG_TO_CONFIRM_LABELS: DragToConfirmLabels = {
  slide: "滑动确认",
  confirmed: "已确认",
  loading: "处理中…",
  handleAriaLabel: (slideLabel) => `${slideLabel}（按 Enter 确认）`,
};

export const TRACK_BASE_CLASSES =
  "relative flex max-w-full items-center overflow-hidden rounded-full border border-solid p-1 font-sans font-medium tracking-[-0.01em] select-none transition-colors duration-(--ui-duration-normal)";

export const TRACK_VARIANT_CLASSES: Record<DragToConfirmVariant, string> = {
  subtle:
    "border-border bg-secondary/75 shadow-[inset_0_1px_2px_rgba(0,0,0,0.06)] dark:bg-card dark:shadow-[inset_0_1px_3px_rgba(0,0,0,0.4)]",
  glass: "border-border/90 bg-card/90 shadow-sm backdrop-blur-md dark:bg-card/85",
};

export const HANDLE_BASE_CLASSES =
  "relative z-10 flex shrink-0 cursor-grab touch-none items-center justify-center rounded-full border-0 outline-none transition-colors duration-(--ui-duration-normal) active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid";

export interface DragSizeTokens {
  track: string;
  handle: string;
  handlePx: number;
  hintPad: string;
  confirmedPad: string;
  icon: string;
}

export const DRAG_SIZE_CONFIG: Record<DragToConfirmSize, DragSizeTokens> = {
  sm: {
    track: "h-12 w-64 text-xs",
    handle: "size-10",
    handlePx: 40,
    hintPad: "pl-10",
    confirmedPad: "pr-10",
    icon: "size-4",
  },
  md: {
    track: "h-14 w-72 text-sm",
    handle: "size-12",
    handlePx: 48,
    hintPad: "pl-12",
    confirmedPad: "pr-12",
    icon: "size-5",
  },
  lg: {
    track: "h-16 w-80 text-[15px]",
    handle: "size-14",
    handlePx: 56,
    hintPad: "pl-14",
    confirmedPad: "pr-14",
    icon: "size-5",
  },
};

export interface DragToneTokens {
  fill: string;
  handleIdle: string;
  handleConfirmed: string;
  confirmedBorder: string;
}

export const DRAG_TONE_CONFIG: Record<DragToConfirmTone, DragToneTokens> = {
  primary: {
    fill: "bg-foreground/10 dark:bg-foreground/14",
    handleIdle:
      "bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.16)]",
    handleConfirmed:
      "bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_8px_rgba(0,0,0,0.18)]",
    confirmedBorder: "border-foreground/30 dark:border-white/28",
  },
  signal: {
    fill: "bg-signal/16 dark:bg-signal/22",
    handleIdle:
      "bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.16)]",
    handleConfirmed:
      "bg-signal text-signal-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_2px_10px_color-mix(in_oklab,var(--ui-signal,var(--signal))_40%,transparent)]",
    confirmedBorder: "border-signal/45",
  },
  destructive: {
    fill: "bg-destructive/16 dark:bg-destructive/22",
    handleIdle:
      "bg-destructive text-destructive-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_8px_rgba(220,38,38,0.28)]",
    handleConfirmed:
      "bg-destructive text-destructive-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_10px_rgba(220,38,38,0.34)]",
    confirmedBorder: "border-destructive/50",
  },
  emerald: {
    fill: "bg-emerald-600/16 dark:bg-palette-green/22",
    handleIdle:
      "bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.16)]",
    handleConfirmed:
      "bg-emerald-700 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_10px_rgba(4,120,87,0.34)] dark:bg-palette-green dark:text-neutral-950",
    confirmedBorder: "border-emerald-600/45 dark:border-emerald-500/50",
  },
};
/** 语义色调 */
export type DragToConfirmTone = "primary" | "signal" | "destructive" | "emerald";

/** 滑轨材质变体 */
export type DragToConfirmVariant = "subtle" | "glass";

/** 滑轨尺寸 */
export type DragToConfirmSize = "sm" | "md" | "lg";

/** 组件内部生成的全部文案 */
export interface DragToConfirmLabels {
  /** 轨道提示文字，也是滑块默认的可访问名称 */
  slide: string;
  /** 确认后显示的文字 */
  confirmed: string;
  /** 加载中显示的文字与读屏提示 */
  loading: string;
  /** 滑块无障碍操作提示模板 */
  handleAriaLabel: (slideLabel: string) => string;
}

export interface DragToConfirmProps extends Omit<ComponentProps<"div">, "children" | "onReset"> {
  /** 覆盖组件内部文案 */
  labels?: Partial<DragToConfirmLabels>;
  /** 轨道提示文字的快捷写法，等价于 labels.slide */
  label?: string;
  /** 确认后文案的快捷写法，等价于 labels.confirmed */
  confirmedLabel?: string;
  /** 受控的确认状态 */
  confirmed?: boolean;
  /** 非受控时的初始确认状态，默认 false */
  defaultConfirmed?: boolean;
  /** 确认状态变化时调用（确认后为 true，复位后为 false） */
  onConfirmedChange?: (confirmed: boolean) => void;
  /** 语义色调，默认 primary */
  tone?: DragToConfirmTone;
  /** 滑轨材质变体，默认 subtle */
  variant?: DragToConfirmVariant;
  /** 滑轨尺寸，默认 md */
  size?: DragToConfirmSize;
  /** 自定义滑块未确认时的图标，默认为右箭头 */
  icon?: ReactNode;
  /** 确认时调用 */
  onConfirm?: () => void;
  /** 自动复位时调用 */
  onReset?: () => void;
  /** 确认后多久自动复位，单位毫秒；0 表示不复位。默认 2500 */
  autoResetDelay?: number;
  /** 跨过确认阈值与确认时是否触发设备震动反馈，默认是 */
  haptics?: boolean;
  /** 加载状态：锁定滑块并显示加载指示 */
  loading?: boolean;
  /** 禁用状态 */
  disabled?: boolean;
}
const CONFIRM_RATIO = 0.9;
const SPRING = { type: "spring", stiffness: 420, damping: 34 } as const;

const triggerVibrate = (pattern: VibratePattern) => {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // 忽略浏览器权限或策略拦截
  }
};

const measureMaxTravel = (
  track: RefObject<HTMLDivElement | null>,
  handle: RefObject<HTMLButtonElement | null>,
) => (track.current?.clientWidth ?? 0) - (handle.current?.offsetWidth ?? 0) - 8;

const useThresholdHaptic = (
  x: MotionValue<number>,
  track: RefObject<HTMLDivElement | null>,
  handle: RefObject<HTMLButtonElement | null>,
  enabled: boolean,
  confirmed: boolean,
) => {
  const crossed = useRef(false);
  const stateRef = useRef({ enabled, confirmed });

  useEffect(() => {
    stateRef.current = { enabled, confirmed };
    if (!confirmed) crossed.current = false;
  });

  useEffect(
    () =>
      x.on("change", (latest) => {
        if (stateRef.current.confirmed || !stateRef.current.enabled) return;
        const limit = measureMaxTravel(track, handle);
        if (limit <= 0) return;
        const reached = latest >= limit * CONFIRM_RATIO;
        if (reached && !crossed.current) {
          crossed.current = true;
          triggerVibrate(10);
        } else if (!reached) {
          crossed.current = false;
        }
      }),
    [x, track, handle],
  );
};

interface DragConfirmOptions {
  confirmed?: boolean | undefined;
  defaultConfirmed?: boolean | undefined;
  onConfirmedChange?: ((confirmed: boolean) => void) | undefined;
  onConfirm?: (() => void) | undefined;
  onReset?: (() => void) | undefined;
  autoResetDelay?: number | undefined;
  haptics?: boolean | undefined;
  disabled?: boolean | undefined;
  loading?: boolean | undefined;
}

const useConfirmedState = ({
  confirmed: controlled,
  defaultConfirmed = false,
  onConfirmedChange,
}: Pick<DragConfirmOptions, "confirmed" | "defaultConfirmed" | "onConfirmedChange">) => {
  const [inner, setInner] = useState(defaultConfirmed);
  const isControlled = controlled !== undefined;
  const confirmed = isControlled ? controlled : inner;
  const updateConfirmed = useCallback(
    (next: boolean) => {
      if (!isControlled) setInner(next);
      onConfirmedChange?.(next);
    },
    [isControlled, onConfirmedChange],
  );
  return { confirmed, isControlled, updateConfirmed };
};

const useMoveMotion = (x: MotionValue<number>) => {
  const reduceMotion = useReducedMotion();
  const animRef = useRef<{ stop: () => void } | null>(null);
  useEffect(() => () => animRef.current?.stop(), []);
  return useCallback(
    (target: number) => {
      animRef.current?.stop();
      if (reduceMotion) x.set(target);
      else animRef.current = animate(x, target, SPRING);
    },
    [reduceMotion, x],
  );
};

interface ActionArgs {
  x: MotionValue<number>;
  confirmed: boolean;
  isControlled: boolean;
  disabled: boolean;
  loading: boolean;
  haptics: boolean;
  autoResetDelay: number;
  maxTravel: () => number;
  moveTo: (target: number) => void;
  updateConfirmed: (next: boolean) => void;
  onConfirm?: (() => void) | undefined;
  onReset?: (() => void) | undefined;
}

const useDragActions = (args: ActionArgs) => {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latestRef = useRef(args);
  useEffect(() => {
    latestRef.current = args;
  });
  useEffect(() => {
    if (!args.confirmed) clearTimeout(timer.current);
  }, [args.confirmed]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const reset = () => {
    const cur = latestRef.current;
    cur.updateConfirmed(false);
    if (!cur.isControlled) cur.moveTo(0);
    cur.onReset?.();
  };
  const confirm = () => {
    const cur = latestRef.current;
    if (cur.confirmed || cur.disabled || cur.loading) return;
    cur.updateConfirmed(true);
    if (!cur.isControlled) cur.moveTo(cur.maxTravel());
    if (cur.haptics) triggerVibrate([12, 24, 18]);
    cur.onConfirm?.();
    if (cur.autoResetDelay > 0 && !cur.isControlled) {
      clearTimeout(timer.current);
      timer.current = setTimeout(reset, cur.autoResetDelay);
    }
  };
  const release = () => {
    const cur = latestRef.current;
    if (cur.disabled || cur.loading) return;
    const limit = cur.maxTravel();
    if (limit > 0 && cur.x.get() >= limit * CONFIRM_RATIO) confirm();
    else cur.moveTo(0);
  };
  return { confirm, release };
};

const useDragConfirm = (options: DragConfirmOptions) => {
  const { autoResetDelay = 2500, haptics = true, disabled = false, loading = false } = options;
  const x = useMotionValue(0);
  const { confirmed, isControlled, updateConfirmed } = useConfirmedState(options);
  const track = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLButtonElement>(null);

  useThresholdHaptic(x, track, handle, haptics && !disabled && !loading, confirmed);
  const maxTravel = useCallback(() => Math.max(0, measureMaxTravel(track, handle)), []);
  const moveTo = useMoveMotion(x);

  useEffect(() => {
    moveTo(confirmed ? maxTravel() : 0);
  }, [confirmed, maxTravel, moveTo]);

  const { confirm, release } = useDragActions({
    x,
    confirmed,
    isControlled,
    disabled,
    loading,
    haptics,
    autoResetDelay,
    maxTravel,
    moveTo,
    updateConfirmed,
    onConfirm: options.onConfirm,
    onReset: options.onReset,
  });

  return { x, confirmed, track, handle, confirm, release, maxTravel };
};
const DEFAULTS = {
  tone: "primary",
  variant: "subtle",
  size: "md",
  disabled: false,
  loading: false,
} as const;

interface TrackLayersProps {
  x: MotionValue<number>;
  maxTravel: () => number;
  labels: DragToConfirmLabels;
  confirmed: boolean;
  loading: boolean;
  sizeTokens: DragSizeTokens;
  toneTokens: DragToneTokens;
}

const TrackLayers = ({
  x,
  maxTravel,
  labels,
  confirmed,
  loading,
  sizeTokens,
  toneTokens,
}: TrackLayersProps) => {
  const hintOpacity = useTransform(x, (value) => 1 - value / Math.max(maxTravel(), 1));
  const fillWidth = useTransform(x, (value) => value + sizeTokens.handlePx);
  const idleText = loading ? labels.loading : confirmed ? "" : labels.slide;

  return (
    <>
      <motion.span
        data-slot="drag-to-confirm-fill"
        aria-hidden="true"
        style={{ width: fillWidth }}
        className={cn("absolute inset-y-1 left-1 rounded-full", toneTokens.fill)}
      />
      <motion.span
        data-slot="drag-to-confirm-hint"
        aria-hidden="true"
        style={{ opacity: loading ? 1 : hintOpacity }}
        className={cn(
          "pointer-events-none absolute inset-0 flex items-center justify-center text-muted-foreground",
          sizeTokens.hintPad,
        )}
      >
        {idleText}
      </motion.span>
      {confirmed && !loading && (
        <span
          data-slot="drag-to-confirm-confirmed"
          aria-hidden="true"
          className={cn(
            "absolute inset-0 flex items-center justify-center font-medium text-foreground",
            sizeTokens.confirmedPad,
          )}
        >
          {labels.confirmed}
        </span>
      )}
    </>
  );
};

interface HandleProps {
  x: MotionValue<number>;
  handle: RefObject<HTMLButtonElement | null>;
  track: RefObject<HTMLDivElement | null>;
  ariaLabel: string;
  icon?: ReactNode;
  locked: boolean;
  confirmed: boolean;
  loading: boolean;
  sizeTokens: DragSizeTokens;
  toneTokens: DragToneTokens;
  onRelease: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

const Handle = ({
  x,
  handle,
  track,
  ariaLabel,
  icon,
  locked,
  confirmed,
  loading,
  sizeTokens,
  toneTokens,
  onRelease,
  onKeyDown,
}: HandleProps) => (
  <motion.button
    ref={handle}
    type="button"
    aria-label={ariaLabel}
    aria-disabled={locked || undefined}
    drag={locked ? false : "x"}
    dragConstraints={track}
    dragElastic={0}
    dragMomentum={false}
    onDragEnd={onRelease}
    onKeyDown={onKeyDown}
    style={{ x }}
    data-slot="drag-to-confirm-handle"
    className={cn(
      HANDLE_BASE_CLASSES,
      sizeTokens.handle,
      confirmed ? toneTokens.handleConfirmed : toneTokens.handleIdle,
      locked && "cursor-not-allowed active:cursor-not-allowed",
    )}
  >
    {loading ? (
      <LoaderCircle
        aria-hidden="true"
        className={cn(sizeTokens.icon, "motion-safe:animate-spin")}
      />
    ) : confirmed ? (
      <Check aria-hidden="true" className={sizeTokens.icon} />
    ) : (
      (icon ?? <ArrowRight aria-hidden="true" className={sizeTokens.icon} />)
    )}
  </motion.button>
);

const createConfirmKeyHandler =
  (blocked: boolean, confirm: () => void) => (event: KeyboardEvent<HTMLButtonElement>) => {
    if (blocked || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    confirm();
  };

const buildTrackClasses = (
  p: { variant: DragToConfirmVariant; disabled: boolean; className?: string | undefined },
  sizeTokens: DragSizeTokens,
  toneTokens: DragToneTokens,
  confirmed: boolean,
) =>
  cn(
    TRACK_BASE_CLASSES,
    TRACK_VARIANT_CLASSES[p.variant],
    sizeTokens.track,
    confirmed && toneTokens.confirmedBorder,
    p.disabled && "opacity-45",
    p.className,
  );

function nativeDivProps(props: DragToConfirmProps) {
  const {
    labels: _labels,
    label: _label,
    confirmedLabel: _confirmedLabel,
    confirmed: _confirmed,
    defaultConfirmed: _defaultConfirmed,
    onConfirmedChange: _onConfirmedChange,
    tone: _tone,
    variant: _variant,
    size: _size,
    icon: _icon,
    onConfirm: _onConfirm,
    onReset: _onReset,
    autoResetDelay: _autoResetDelay,
    haptics: _haptics,
    loading: _loading,
    disabled: _disabled,
    className: _className,
    ref: _ref,
    ...rest
  } = props;
  return rest;
}

const useMergedLabels = (
  labels: Partial<DragToConfirmLabels> | undefined,
  label: string | undefined,
  confirmedLabel: string | undefined,
): DragToConfirmLabels =>
  useMemo(
    () => ({
      ...DEFAULT_DRAG_TO_CONFIRM_LABELS,
      ...(label !== undefined ? { slide: label } : {}),
      ...(confirmedLabel !== undefined ? { confirmed: confirmedLabel } : {}),
      ...labels,
    }),
    [labels, label, confirmedLabel],
  );

const resolveDragProps = (p: DragToConfirmProps) => ({
  tone: p.tone ?? DEFAULTS.tone,
  variant: p.variant ?? DEFAULTS.variant,
  size: p.size ?? DEFAULTS.size,
  disabled: p.disabled ?? DEFAULTS.disabled,
  loading: p.loading ?? DEFAULTS.loading,
});

const liveText = (loading: boolean, confirmed: boolean, labels: DragToConfirmLabels) =>
  loading ? labels.loading : confirmed ? labels.confirmed : "";

export const DragToConfirm = ({ ref, ...inputProps }: DragToConfirmProps) => {
  const p = resolveDragProps(inputProps);
  const labels = useMergedLabels(inputProps.labels, inputProps.label, inputProps.confirmedLabel);
  const { x, confirmed, track, handle, confirm, release, maxTravel } = useDragConfirm(inputProps);
  useImperativeHandle(ref, () => track.current as HTMLDivElement, [track]);
  const sizeTokens = DRAG_SIZE_CONFIG[p.size];
  const toneTokens = DRAG_TONE_CONFIG[p.tone];
  const blocked = p.disabled || p.loading;
  const trackClass = buildTrackClasses(
    { variant: p.variant, disabled: p.disabled, className: inputProps.className },
    sizeTokens,
    toneTokens,
    confirmed,
  );
  const shared = { x, confirmed, loading: p.loading, sizeTokens, toneTokens };

  return (
    <div
      ref={track}
      data-slot="drag-to-confirm"
      data-tone={p.tone}
      data-variant={p.variant}
      data-size={p.size}
      data-confirmed={confirmed ? "" : undefined}
      data-loading={p.loading ? "" : undefined}
      data-disabled={p.disabled ? "" : undefined}
      aria-busy={p.loading || undefined}
      className={trackClass}
      {...nativeDivProps(inputProps)}
    >
      <TrackLayers {...shared} maxTravel={maxTravel} labels={labels} />
      <Handle
        {...shared}
        handle={handle}
        track={track}
        ariaLabel={p.loading ? labels.loading : labels.handleAriaLabel(labels.slide)}
        icon={inputProps.icon}
        locked={blocked || confirmed}
        onRelease={release}
        onKeyDown={createConfirmKeyHandler(blocked, confirm)}
      />
      <span aria-live="polite" className="sr-only">
        {liveText(p.loading, confirmed, labels)}
      </span>
    </div>
  );
};
