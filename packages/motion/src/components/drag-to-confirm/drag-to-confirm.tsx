"use client";

/**
 * DragToConfirm：必须把滑块拖到尽头才会确认的滑轨，用于删除、转账这类关键操作。
 *
 * 拖到九成以上松手即确认，否则滑块弹回起点；拖动过程中提示文字逐渐淡出。
 * 键盘用户可以聚焦滑块后按 Enter 或空格直接确认，这是拖动的替代方式。
 * 确认与加载结果通过播报区告知屏幕阅读器。
 */
import { cn } from "@matt-ui/utils";
import { ArrowRight, Check, LoaderCircle } from "lucide-react";
import { motion, useTransform, type MotionValue } from "motion/react";
import {
  useImperativeHandle,
  useMemo,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import {
  DEFAULT_DRAG_TO_CONFIRM_LABELS,
  DRAG_SIZE_CONFIG,
  DRAG_TONE_CONFIG,
  HANDLE_BASE_CLASSES,
  TRACK_BASE_CLASSES,
  TRACK_VARIANT_CLASSES,
  type DragSizeTokens,
  type DragToneTokens,
} from "./drag-to-confirm.variants.js";
import type {
  DragToConfirmLabels,
  DragToConfirmProps,
  DragToConfirmVariant,
} from "./drag-to-confirm.types.js";
import { useDragConfirm } from "./use-drag-confirm.js";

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
