"use client";

/* oxlint-disable jsx-a11y/prefer-tag-over-role, jsx-a11y/no-noninteractive-element-interactions --
   步骤项与内容面板混排使 ol/li 无法容纳合法子节点，遵循定案用 div+role=list/listitem；
   键盘漫游（方向键/Home/End）必须委托在容器上 */
/**
 * Stepper：步骤编排基元。parts 组合式，自定义状态机 + roving tabindex；
 * linear 模式禁止跳到未完成的后续步骤，键盘方向键漫游、Enter/Space 激活。
 * 遵循定案采用 div + role=list/listitem 容器语义，内容面板与步骤项混排时靠 flex-wrap 换行。
 */
import { cn } from "@matt-ui/utils";
import { Check } from "lucide-react";
import { useContext, useId, useMemo, useState } from "react";
import { StepperContext, StepperItemContext, type StepperContextValue } from "./stepper-context.js";
import { handleStepperKeyDown } from "./stepper-keyboard.js";
import type {
  StepperContentProps,
  StepperItemProps,
  StepperProps,
  StepperSeparatorProps,
  StepperTriggerProps,
  StepState,
} from "./stepper.types.js";
import {
  STEPPER_CONTENT_CLASS,
  STEPPER_DESCRIPTION_CLASS,
  STEPPER_TITLE_CLASS,
  STEPPER_TRIGGER_CLASS,
  stepperIndicatorVariants,
  stepperItemVariants,
  stepperRootVariants,
  stepperSeparatorVariants,
} from "./stepper.variants.js";

export const Stepper = ({
  value,
  defaultValue = 0,
  onValueChange,
  orientation = "horizontal",
  linear = false,
  className,
  onKeyDown,
  children,
  ...props
}: StepperProps) => {
  const baseId = useId();
  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = value ?? internalValue;

  const contextValue = useMemo<StepperContextValue>(
    () => ({
      value: currentValue,
      orientation,
      linear,
      baseId,
      activate: (step) => {
        if (linear && step > currentValue + 1) return;
        if (value === undefined) setInternalValue(step);
        onValueChange?.(step);
      },
    }),
    [currentValue, orientation, linear, baseId, value, onValueChange],
  );

  return (
    <StepperContext value={contextValue}>
      <div
        role="list"
        data-slot="stepper"
        data-orientation={orientation}
        className={cn(stepperRootVariants({ orientation }), className)}
        onKeyDown={(event) => {
          handleStepperKeyDown(event, orientation);
          onKeyDown?.(event);
        }}
        {...props}
      >
        {children}
      </div>
    </StepperContext>
  );
};

export const StepperItem = ({
  step,
  title,
  description,
  icon,
  disabled = false,
  className,
  children,
  ...props
}: StepperItemProps) => {
  const root = useContext(StepperContext);
  if (!root) throw new Error("StepperItem 必须渲染在 Stepper 内部");
  const state: StepState =
    step < root.value ? "completed" : step === root.value ? "active" : "pending";
  const itemValue = useMemo(
    () => ({ step, state, disabled, title, description, icon }),
    [step, state, disabled, title, description, icon],
  );
  return (
    <StepperItemContext value={itemValue}>
      <div
        role="listitem"
        data-slot="stepper-item"
        data-completed={state === "completed" || undefined}
        data-active={state === "active" || undefined}
        data-pending={state === "pending" || undefined}
        className={cn(stepperItemVariants({ orientation: root.orientation }), className)}
        {...props}
      >
        {children}
      </div>
    </StepperItemContext>
  );
};

/** 将步骤状态展开为定案要求的三个布尔 data 属性 */
const stateAttributes = (state: StepState) => ({
  "data-completed": state === "completed" || undefined,
  "data-active": state === "active" || undefined,
  "data-pending": state === "pending" || undefined,
});

const StepperLoadingSpinner = () => (
  <span className="size-3.5 animate-spin rounded-full border-2 border-solid border-current border-t-transparent motion-reduce:animate-none" />
);

/** 触发器内部：指示器圆环 + 标题/描述，loading 时指示器替换为 spinner */
const StepperTriggerInner = ({ loading }: { loading: boolean }) => {
  const item = useContext(StepperItemContext);
  if (!item) return null;
  return (
    <>
      <span className={stepperIndicatorVariants({ state: item.state })} aria-hidden="true">
        {loading ? (
          <StepperLoadingSpinner />
        ) : item.state === "completed" ? (
          <Check className="size-3.5" strokeWidth={2.5} />
        ) : (
          (item.icon ?? item.step + 1)
        )}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className={STEPPER_TITLE_CLASS}>{item.title}</span>
        {item.description && <span className={STEPPER_DESCRIPTION_CLASS}>{item.description}</span>}
      </span>
    </>
  );
};

export const StepperTrigger = ({
  loading = false,
  className,
  children,
  onClick,
  ...props
}: StepperTriggerProps) => {
  const root = useContext(StepperContext);
  const item = useContext(StepperItemContext);
  if (!root || !item) throw new Error("StepperTrigger 必须渲染在 StepperItem 内部");
  const isLinearLocked = root.linear && item.step > root.value + 1;
  const disabled = item.disabled || isLinearLocked;

  return (
    <button
      type="button"
      data-slot="stepper-trigger"
      {...stateAttributes(item.state)}
      id={`${root.baseId}-trigger-${item.step}`}
      aria-controls={`${root.baseId}-content-${item.step}`}
      aria-current={item.state === "active" ? "step" : undefined}
      aria-busy={loading || undefined}
      disabled={disabled}
      tabIndex={item.step === root.value ? 0 : -1}
      onClick={(event) => {
        root.activate(item.step);
        onClick?.(event);
      }}
      className={cn(STEPPER_TRIGGER_CLASS, className)}
      {...props}
    >
      <StepperTriggerInner loading={loading} />
      {children}
    </button>
  );
};

export const StepperSeparator = ({ className, ...props }: StepperSeparatorProps) => {
  const root = useContext(StepperContext);
  const item = useContext(StepperItemContext);
  if (!root || !item) throw new Error("StepperSeparator 必须渲染在 StepperItem 内部");
  return (
    <span
      aria-hidden="true"
      data-slot="stepper-separator"
      className={cn(
        stepperSeparatorVariants({
          orientation: root.orientation,
          completed: item.state === "completed",
        }),
        className,
      )}
      {...props}
    />
  );
};

export const StepperContent = ({
  step,
  forceMount = false,
  className,
  children,
  ...props
}: StepperContentProps) => {
  const root = useContext(StepperContext);
  if (!root) throw new Error("StepperContent 必须渲染在 Stepper 内部");
  const active = step === root.value;
  if (!active && !forceMount) return null;
  return (
    <div
      data-slot="stepper-content"
      data-active={active || undefined}
      data-pending={!active || undefined}
      id={`${root.baseId}-content-${step}`}
      aria-labelledby={`${root.baseId}-trigger-${step}`}
      hidden={!active}
      className={cn(STEPPER_CONTENT_CLASS, className)}
      {...props}
    >
      {children}
    </div>
  );
};
