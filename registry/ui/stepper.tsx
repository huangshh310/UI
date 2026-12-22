// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Check } from "lucide-react";
import {
  createContext,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useContext,
  useId,
  useMemo,
  useState,
} from "react";

export const stepperRootVariants = cva("flex", {
  variants: {
    orientation: {
      horizontal: "w-full flex-row flex-wrap items-start",
      vertical: "w-full flex-col",
    },
  },
  defaultVariants: {
    orientation: "horizontal",
  },
});

export const stepperItemVariants = cva("flex font-sans", {
  variants: {
    orientation: {
      horizontal: "grow flex-row items-start gap-2.5 last:grow-0",
      vertical: "w-full flex-col gap-1.5",
    },
  },
  defaultVariants: {
    orientation: "horizontal",
  },
});

export const STEPPER_TRIGGER_CLASS =
  "group flex appearance-none items-start gap-2.5 rounded-lg border-0 bg-transparent p-1 text-left font-sans outline-none transition-colors duration-(--ui-duration-fast) not-disabled:cursor-pointer not-disabled:hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const stepperIndicatorVariants = cva(
  "flex size-6 shrink-0 items-center justify-center rounded-full border border-solid font-sans text-xs leading-none font-medium transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      state: {
        completed: "border-transparent bg-primary text-primary-foreground",
        active: "border-primary bg-card text-foreground ring-2 ring-primary/12",
        pending: "border-border bg-card text-muted-foreground",
      },
    },
    defaultVariants: {
      state: "pending",
    },
  },
);

export const STEPPER_TITLE_CLASS =
  "text-[13px] leading-6 font-medium whitespace-nowrap text-foreground group-data-[pending]:font-normal group-data-[pending]:text-muted-foreground";

export const STEPPER_DESCRIPTION_CLASS = "text-xs leading-5 text-muted-foreground";

export const stepperSeparatorVariants = cva(
  "block shrink-0 transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      orientation: {
        horizontal: "mt-4 h-px min-w-4 flex-1",
        vertical: "ms-4 min-h-6 w-px flex-1",
      },
      completed: {
        true: "bg-primary/80",
        false: "bg-border",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
      completed: false,
    },
  },
);

export const STEPPER_CONTENT_CLASS = "w-full text-sm text-foreground";
export type StepperOrientation = "horizontal" | "vertical";
export type StepState = "completed" | "active" | "pending";

export interface StepperProps extends Omit<ComponentProps<"div">, "onChange"> {
  /** 受控当前步骤索引 */
  value?: number;
  /** 初始步骤索引 */
  defaultValue?: number;
  /** 步骤变化回调 */
  onValueChange?: (value: number) => void;
  /** 排列方向，决定键盘漫游键位与分隔线走向 */
  orientation?: StepperOrientation;
  /** 线性模式：禁止跳到未完成的后续步骤 */
  linear?: boolean;
}

export interface StepperItemProps extends Omit<ComponentProps<"div">, "title"> {
  /** 步骤索引（从 0 开始） */
  step: number;
  /** 步骤标题 */
  title: ReactNode;
  /** 步骤描述 */
  description?: ReactNode;
  /** 指示器自定义图标，completed 时仍以对勾呈现 */
  icon?: ReactNode;
  /** 禁用该步骤 */
  disabled?: boolean;
}

export interface StepperTriggerProps extends ComponentProps<"button"> {
  /** 当前步骤执行中：指示器渲染 spinner 并标记 aria-busy */
  loading?: boolean;
}

export type StepperSeparatorProps = ComponentProps<"span">;

export interface StepperContentProps extends ComponentProps<"div"> {
  /** 内容对应的步骤索引 */
  step: number;
  /** 未激活时也保持挂载（以 hidden 隐藏），默认卸载 */
  forceMount?: boolean;
}
interface StepperContextValue {
  /** 当前步骤索引 */
  value: number;
  orientation: StepperOrientation;
  linear: boolean;
  /** useId 生成的实例前缀，保证多实例 aria-controls/labelledby 唯一 */
  baseId: string;
  /** 激活某一步骤（内含 linear 约束守卫） */
  activate: (step: number) => void;
}

const StepperContext = createContext<StepperContextValue | null>(null);

interface StepperItemContextValue {
  step: number;
  state: StepState;
  disabled: boolean;
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
}

const StepperItemContext = createContext<StepperItemContextValue | null>(null);
const resolveNextIndex = (key: string, index: number, length: number) => {
  if (key === "ArrowRight" || key === "ArrowDown") return (index + 1) % length;
  if (key === "ArrowLeft" || key === "ArrowUp") return (index - 1 + length) % length;
  if (key === "Home") return 0;
  if (key === "End") return length - 1;
  return null;
};

const isHandledKey = (key: string, orientation: StepperOrientation) => {
  if (key === "Home" || key === "End") return true;
  if (orientation === "horizontal") return key === "ArrowRight" || key === "ArrowLeft";
  return key === "ArrowDown" || key === "ArrowUp";
};

const handleStepperKeyDown = (
  event: KeyboardEvent<HTMLElement>,
  orientation: StepperOrientation,
) => {
  if (!isHandledKey(event.key, orientation)) return;
  const target = event.target as HTMLElement | null;
  if (!target || target.tagName !== "BUTTON") return;
  const triggers = Array.from(
    event.currentTarget.querySelectorAll<HTMLButtonElement>(
      '[data-slot="stepper-trigger"]:not(:disabled)',
    ),
  );
  const index = triggers.indexOf(target as HTMLButtonElement);
  if (index === -1) return;
  const next = resolveNextIndex(event.key, index, triggers.length);
  if (next === null) return;
  event.preventDefault();
  triggers[next]?.focus();
};
/* oxlint-disable jsx-a11y/prefer-tag-over-role, jsx-a11y/no-noninteractive-element-interactions --
   步骤项与内容面板混排使 ol/li 无法容纳合法子节点，遵循定案用 div+role=list/listitem；
   键盘漫游（方向键/Home/End）必须委托在容器上 */
/**
 * Stepper：步骤编排基元。parts 组合式，自定义状态机 + roving tabindex；
 * linear 模式禁止跳到未完成的后续步骤，键盘方向键漫游、Enter/Space 激活。
 * 遵循定案采用 div + role=list/listitem 容器语义，内容面板与步骤项混排时靠 flex-wrap 换行。
 */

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
