/**
 * 拖动确认的状态逻辑：受控/非受控确认状态、滑块位置、松手判定、震动反馈与自动复位。
 */
import { animate, useMotionValue, useReducedMotion, type MotionValue } from "motion/react";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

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

export const useDragConfirm = (options: DragConfirmOptions) => {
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
