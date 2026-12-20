"use client";

/**
 * OtpInput：自动推进、支持整段粘贴与弹簧弹出反馈的一次性验证码输入组件。
 * 内置自动前进、退格回退、整段粘贴分发与原生表单校验；
 * 字符落位时的弹跳动效由 motion 驱动，减少动态效果时自动跳过。
 */
import { OTPField } from "@base-ui/react/otp-field";
import { cn } from "@matt-ui/utils";
import { animate, useReducedMotion } from "motion/react";
import { Fragment, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import type {
  OtpInputLabels,
  OtpInputProps,
  OtpInputSize,
  OtpInputStatus,
  OtpInputVariant,
} from "./otp-input.types.js";
import {
  DEFAULT_OTP_INPUT_LABELS,
  OTP_SIZE_CLASSES,
  OTP_SLOT_BASE,
  OTP_STATUS_CLASSES,
  OTP_VARIANT_CLASSES,
} from "./otp-input.variants.js";

const groupedEdgeClass = (index: number, length: number, separatorAt?: number) => {
  const isGroupStart = index === 0 || index === separatorAt;
  const isGroupEnd =
    index === length - 1 || (separatorAt !== undefined && index === separatorAt - 1);
  return cn(
    !isGroupStart && "-ml-px",
    isGroupStart && "rounded-l-xl",
    isGroupEnd && "rounded-r-xl",
  );
};

interface OtpSlotProps {
  index: number;
  length: number;
  separatorAt?: number;
  char: string;
  variant: OtpInputVariant;
  size: OtpInputSize;
  status: OtpInputStatus;
  describedBy?: string;
  reduceMotion: boolean;
  slotLabel: OtpInputLabels["slot"];
}

const OtpSlot = ({
  index,
  length,
  separatorAt,
  char,
  variant,
  size,
  status,
  describedBy,
  reduceMotion,
  slotLabel,
}: OtpSlotProps) => {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const previousRef = useRef(char);

  useEffect(() => {
    const prev = previousRef.current;
    previousRef.current = char;
    if (reduceMotion || !char || char === prev || !wrapperRef.current) return;
    animate(
      wrapperRef.current,
      { scale: [0.92, 1.07, 1] },
      { duration: 0.22, ease: [0.34, 1.56, 0.64, 1] },
    );
  }, [char, reduceMotion]);

  return (
    <span ref={wrapperRef} className="inline-flex">
      <OTPField.Input
        aria-label={index === 0 ? undefined : slotLabel(index + 1, length)}
        aria-invalid={status === "error" ? true : undefined}
        aria-describedby={describedBy}
        data-slot="otp-input-slot"
        className={cn(
          OTP_SLOT_BASE,
          OTP_SIZE_CLASSES[size],
          OTP_VARIANT_CLASSES[variant],
          variant === "grouped" && groupedEdgeClass(index, length, separatorAt),
          OTP_STATUS_CLASSES[status],
        )}
      />
    </span>
  );
};

const OtpSlots = ({
  length,
  separatorAt,
  separator,
  value,
  variant,
  size,
  status,
  describedBy,
  reduceMotion,
  slotLabel,
}: {
  length: number;
  separatorAt?: number;
  separator?: ReactNode;
  value: string;
  variant: OtpInputVariant;
  size: OtpInputSize;
  status: OtpInputStatus;
  describedBy?: string;
  reduceMotion: boolean;
  slotLabel: OtpInputLabels["slot"];
}) => (
  <>
    {Array.from({ length }, (_, index) => (
      <Fragment key={index}>
        {separatorAt === index && (
          <OTPField.Separator
            aria-hidden="true"
            className="mx-1.5 inline-flex items-center justify-center text-muted-foreground/50"
          >
            {separator ?? <span className="h-0.5 w-2.5 rounded-full bg-muted-foreground/35" />}
          </OTPField.Separator>
        )}
        <OtpSlot
          index={index}
          length={length}
          separatorAt={separatorAt}
          char={value[index] ?? ""}
          variant={variant}
          size={size}
          status={status}
          describedBy={describedBy}
          reduceMotion={reduceMotion}
          slotLabel={slotLabel}
        />
      </Fragment>
    ))}
  </>
);

const useOtpState = (
  value: string | undefined,
  defaultValue: string,
  onValueChange: ((value: string) => void) | undefined,
) => {
  const [internal, setInternal] = useState(defaultValue);
  const handleChange = (next: string) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };
  return {
    current: value ?? internal,
    controlledProps: value !== undefined ? { value } : { defaultValue },
    handleChange,
  };
};

const OtpFeedback = ({ id, hint, error }: { id: string; hint?: ReactNode; error?: ReactNode }) => {
  if (error) {
    return (
      <p id={id} role="alert" data-slot="otp-input-error" className="m-0 text-xs text-destructive">
        {error}
      </p>
    );
  }
  if (hint) {
    return (
      <p id={id} data-slot="otp-input-hint" className="m-0 text-xs text-muted-foreground">
        {hint}
      </p>
    );
  }
  return null;
};

const normalizeOtpConfig = (props: OtpInputProps, labels: OtpInputLabels) => ({
  length: props.length ?? 6,
  variant: props.variant ?? "default",
  size: props.size ?? "md",
  status: (props.error || props.invalid ? "error" : (props.status ?? "default")) as OtpInputStatus,
  defaultValue: props.defaultValue ?? "",
  labelText: props.label ?? props["aria-label"] ?? labels.group,
});

const OtpLabel = ({
  htmlFor,
  label,
  fallback,
}: {
  htmlFor: string;
  label?: ReactNode;
  fallback: ReactNode;
}) => (
  <label
    htmlFor={htmlFor}
    data-slot="otp-input-label"
    className={label ? "text-[13px] font-medium tracking-tight text-foreground" : "sr-only"}
  >
    {fallback}
  </label>
);

const OtpFieldBox = ({
  props,
  rootId,
  describedBy,
  config,
  state,
  reduceMotion,
  slotLabel,
}: {
  props: OtpInputProps;
  rootId: string;
  describedBy?: string;
  config: ReturnType<typeof normalizeOtpConfig>;
  state: ReturnType<typeof useOtpState>;
  reduceMotion: boolean;
  slotLabel: OtpInputLabels["slot"];
}) => (
  <OTPField.Root
    id={rootId}
    name={props.name}
    length={config.length}
    validationType={props.validationType}
    mask={props.mask}
    disabled={props.disabled}
    readOnly={props.readOnly}
    required={props.required}
    {...state.controlledProps}
    onValueChange={state.handleChange}
    onValueComplete={(completed: string) => props.onComplete?.(completed)}
    data-slot="otp-input-field"
    className={cn("inline-flex items-center", config.variant === "grouped" ? "gap-0" : "gap-2")}
  >
    <OtpSlots
      length={config.length}
      separatorAt={props.separatorAt}
      separator={props.separator}
      value={state.current}
      variant={config.variant}
      size={config.size}
      status={config.status}
      describedBy={describedBy}
      reduceMotion={reduceMotion}
      slotLabel={slotLabel}
    />
  </OTPField.Root>
);

export const OtpInput = (props: OtpInputProps) => {
  const autoId = useId();
  const rootId = props.id ?? autoId;
  const feedbackId = `${rootId}-feedback`;
  const describedBy = props.error || props.hint ? feedbackId : undefined;
  const labels = useMemo(() => ({ ...DEFAULT_OTP_INPUT_LABELS, ...props.labels }), [props.labels]);
  const config = normalizeOtpConfig(props, labels);
  const reduceMotion = Boolean(useReducedMotion());
  const state = useOtpState(props.value, config.defaultValue, props.onValueChange);

  return (
    <div
      data-slot="otp-input"
      data-status={config.status}
      data-invalid={config.status === "error" ? "" : undefined}
      className={cn("inline-flex flex-col gap-2 font-sans", props.className)}
      style={props.style}
    >
      <OtpLabel htmlFor={rootId} label={props.label} fallback={config.labelText} />
      <OtpFieldBox
        props={props}
        rootId={rootId}
        describedBy={describedBy}
        config={config}
        state={state}
        reduceMotion={reduceMotion}
        slotLabel={labels.slot}
      />
      <OtpFeedback id={feedbackId} hint={props.hint} error={props.error} />
    </div>
  );
};
