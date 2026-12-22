// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Rating:星级评分输入与展示。
 *
 * 设计融合 reui Rating 的表面模型(底星 + 覆盖层宽度裁切实现分数填充)
 * 与 WAI-ARIA slider 的键盘契约;交互状态机在 use-rating.ts。
 * 表单参与通过隐藏 input 同步当前值,禁用态遵循原生规范不提交。
 */

import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import {
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const ratingVariants = cva("flex items-center", {
  variants: {
    size: {
      sm: "gap-1.5",
      default: "gap-2",
      lg: "gap-2.5",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

export const ratingStarVariants = cva("relative inline-flex shrink-0", {
  variants: {
    size: {
      sm: "size-4",
      default: "size-5",
      lg: "size-6",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

export const ratingValueVariants = cva("text-muted-foreground tabular-nums", {
  variants: {
    size: {
      sm: "text-xs",
      default: "text-sm",
      lg: "text-base",
    },
  },
  defaultVariants: {
    size: "default",
  },
});
export type RatingSize = VariantProps<typeof ratingVariants>["size"];

/** 组件内部生成的文案；含变量的文案为函数 */
export interface RatingLabels {
  /** 未提供 aria-label / aria-labelledby 时轨道的无障碍名称 */
  label: string;
  /** 读屏播报的分值文本，同时用于只读态图片名称 */
  valueText: (value: number, max: number) => string;
}

export interface RatingProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  /** 受控值；传入后组件不维护内部状态 */
  value?: number;
  /** 非受控初始值 */
  defaultValue?: number;
  /** 最大分值（星星数量） */
  max?: number;
  /** 步进精度：1 整星 / 0.5 半星 / 0.1 十分位 */
  step?: number;
  /** 只读展示，不响应指针与键盘 */
  readOnly?: boolean;
  /** 禁用：不可交互且降低透明度 */
  disabled?: boolean;
  /** 表单字段名（可交互时写入隐藏 input 参与原生提交） */
  name?: string;
  /** 在尾部显示数值文本 */
  showValue?: boolean;
  /** 必填：轨道标记 aria-required */
  required?: boolean;
  /** 错误提示；存在时渲染 role=alert 文案并经 aria-describedby 关联到轨道 */
  error?: ReactNode;
  /** 覆盖尾部数值文本格式，默认一位小数 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<RatingLabels>;
  /** 尺寸规格 */
  size?: RatingSize;
  /** 自定义星形图标；默认五角星 */
  icon?: ReactNode;
  /** 值变更回调（用户交互触发，精度按 step 对齐） */
  onValueChange?: (value: number) => void;
}
export const DEFAULT_RATING_LABELS: RatingLabels = {
  label: "评分",
  valueText: (value, max) => `${value} / ${max}`,
};

/** 尾部数值文本的默认格式：一位小数 */
const formatRatingValue = (value: number) => value.toFixed(1);
/** step 的小数位数决定对齐精度:0.1 步进不会产出 0.30000000000000004 这类浮点噪声 */
const decimalPlaces = (step: number): number => {
  const text = String(step);
  const dot = text.indexOf(".");
  return dot === -1 ? 0 : text.length - dot - 1;
};

/** 值按 step 对齐并钳制在 [0, max];只在用户交互提交时应用,分数初始值保持完整填充精度 */
const alignValue = (value: number, step: number, max: number): number => {
  const aligned = Math.round(value / step) * step;
  const rounded = Number(aligned.toFixed(Math.max(decimalPlaces(step), 0)));
  return Math.min(Math.max(rounded, 0), max);
};

/** 显示值只钳制不对齐:3.5 星在 step=1 下仍渲染半颗填充 */
const clampValue = (value: number, max: number): number => Math.min(Math.max(value, 0), max);

/** 指针横向比例 → 候选值:向上对齐到所在星位,指向哪颗星就预览/提交到哪颗 */
const valueFromPointer = (
  event: MouseEvent<HTMLDivElement>,
  max: number,
  step: number,
): number | null => {
  const rect = event.currentTarget.getBoundingClientRect();
  if (rect.width === 0) return null;
  const ratio = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
  if (ratio === 0) return null;
  return alignValue(Math.ceil((ratio * max) / step) * step, step, max);
};

/** slider 键盘动作表:先把当前值对齐到 step 再步进,避免分数初始值一次跳两档 */
const keyActions = (committed: number, step: number, max: number): Record<string, number> => {
  const aligned = alignValue(committed, step, max);
  return {
    ArrowRight: alignValue(aligned + step, step, max),
    ArrowUp: alignValue(aligned + step, step, max),
    ArrowLeft: alignValue(aligned - step, step, max),
    ArrowDown: alignValue(aligned - step, step, max),
    Home: 0,
    End: max,
  };
};

/** step 规整:非有限数或小于等于 0 时回退为 1,下限 0.1;与 wc 内核同一规则 */
const normalizeStep = (step: number): number =>
  Number.isFinite(step) && step > 0 ? Math.max(step, 0.1) : 1;

interface UseRatingOptions {
  value?: number;
  defaultValue: number;
  max: number;
  step: number;
  interactive: boolean;
  onValueChange?: (value: number) => void;
}

interface RatingController {
  /** 提交后的实际分值(受控时回读 value) */
  committed: number;
  /** 悬停预览时的展示值,否则等于 committed */
  displayValue: number;
  handleKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  handleClick: (event: MouseEvent<HTMLDivElement>) => void;
  handleMouseMove: (event: MouseEvent<HTMLDivElement>) => void;
  handleMouseLeave: () => void;
  /** 非受控时还原到初始 defaultValue;受控模式为空操作 */
  reset: () => void;
}

interface ControllerDeps {
  committed: number;
  controlled: boolean;
  defaultValue: number;
  displayValue: number;
  interactive: boolean;
  max: number;
  step: number;
  onValueChange?: (value: number) => void;
  setHoverValue: (next: number | null | ((previous: number | null) => number | null)) => void;
  setInnerValue: (next: number) => void;
}

/** 组装事件处理器与 commit/reset 动作;提取出来控制 useRating 本体的行数 */
const buildController = (deps: ControllerDeps): RatingController => {
  const {
    committed,
    controlled,
    defaultValue,
    displayValue,
    interactive,
    max,
    step,
    onValueChange,
    setHoverValue,
    setInnerValue,
  } = deps;
  const commit = (next: number): void => {
    if (!controlled) setInnerValue(next);
    // 提交后指针悬停预览必须让位,否则键盘步进结果不可见
    setHoverValue(null);
    if (next !== committed) onValueChange?.(next);
  };
  return {
    committed,
    displayValue,
    handleKeyDown: (event) => {
      if (!interactive) return;
      const next = keyActions(committed, step, max)[event.key];
      if (next === undefined) return;
      event.preventDefault();
      commit(next);
    },
    handleClick: (event) => {
      if (!interactive) return;
      const next = valueFromPointer(event, max, step);
      if (next !== null) commit(next);
    },
    handleMouseMove: (event) => {
      if (!interactive) return;
      const hover = valueFromPointer(event, max, step) ?? 0;
      setHoverValue((previous) => (previous === hover ? previous : hover));
    },
    handleMouseLeave: () => setHoverValue(null),
    reset: () => {
      if (!controlled) {
        setInnerValue(clampValue(defaultValue, max));
        setHoverValue(null);
      }
    },
  };
};

const useRating = ({
  value,
  defaultValue,
  max,
  step: rawStep,
  interactive,
  onValueChange,
}: UseRatingOptions): RatingController => {
  const step = normalizeStep(rawStep);
  const controlled = value !== undefined;
  const [innerValue, setInnerValue] = useState(() => clampValue(defaultValue, max));
  const [hoverValue, setHoverValue] = useState<number | null>(null);
  const committed = controlled ? clampValue(value, max) : innerValue;
  const displayValue = interactive && hoverValue !== null ? hoverValue : committed;

  const controller = useMemo<RatingController>(
    () =>
      buildController({
        committed,
        controlled,
        defaultValue,
        displayValue,
        interactive,
        max,
        onValueChange,
        setHoverValue,
        setInnerValue,
        step,
      }),
    [committed, controlled, defaultValue, displayValue, interactive, max, onValueChange, step],
  );

  return controller;
};

/** 非受控表单参与:hidden input 的 reset 事件不会回写 React 状态,需要显式监听还原。
 * 返回挂到根节点的 ref;受控模式与表单缺失时为空操作。 */
const useRatingFormReset = (
  controlled: boolean,
  reset: () => void,
): React.RefObject<HTMLDivElement | null> => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const resetRef = useRef(reset);
  useEffect(() => {
    resetRef.current = reset;
  }, [reset]);
  useEffect(() => {
    if (controlled) return;
    const form = rootRef.current?.closest("form");
    if (!form) return;
    const listener = () => resetRef.current();
    form.addEventListener("reset", listener);
    return () => form.removeEventListener("reset", listener);
  }, [controlled]);
  return rootRef;
};
/** 星形像素尺寸表：填充裁剪层里的实心星必须保持完整宽度,否则会随裁剪宽度收缩 */
const STAR_ICON_SIZE: Record<string, string> = {
  sm: "size-4",
  default: "size-5",
  lg: "size-6",
};

/** 底星：只有描边的空星;fill=none 避免 presentation attribute 覆盖工具类 */
const BaseStarIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
  </svg>
);

/** 填充星：实心星,颜色由外层 text-* 决定 */
const FilledStarIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
  </svg>
);

/** 单颗星：底星(空描边) + 宽度百分比裁切的实心填充层 */
const RatingStar = ({
  index,
  displayValue,
  size,
  icon,
}: {
  index: number;
  displayValue: number;
  size: NonNullable<RatingProps["size"]>;
  icon: ReactNode;
}) => {
  const fillPercent = Math.min(Math.max(displayValue - index, 0), 1) * 100;
  const iconSize = STAR_ICON_SIZE[size ?? "default"];
  return (
    <span data-slot="rating-star" className={cn(ratingStarVariants({ size }))}>
      <span aria-hidden="true" className="text-muted-foreground/30">
        {icon ?? <BaseStarIcon className={iconSize} />}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 overflow-hidden text-primary"
        style={{ width: `${fillPercent}%` }}
      >
        {icon ?? <FilledStarIcon className={iconSize} />}
      </span>
    </span>
  );
};

/** 轨道、数值文本与错误提示共享的展示配置 */
interface RatingView {
  labels: RatingLabels;
  format: (value: number) => string;
  max: number;
  size: NonNullable<RatingProps["size"]>;
  interactive: boolean;
  disabled: boolean;
  required: boolean;
  ariaLabel: string | undefined;
  ariaLabelledby: string | undefined;
  ariaDescribedby: string | undefined;
}

/** slider 态的 ARIA 属性集;img 态在外层单独组装 */
const sliderAria = (committed: number, view: RatingView) =>
  ({
    tabIndex: 0,
    "aria-valuemin": 0,
    "aria-valuemax": view.max,
    "aria-valuenow": committed,
    "aria-valuetext": view.labels.valueText(committed, view.max),
    "aria-required": view.required || undefined,
  }) as const;

/** 未显式命名时的默认无障碍名称：交互态为通用名称，只读态附带分值 */
const trackLabel = (view: RatingView, committed: number) => {
  if (view.ariaLabel !== undefined) return view.ariaLabel;
  if (view.ariaLabelledby) return undefined;
  if (view.interactive) return view.labels.label;
  return `${view.labels.label} ${view.labels.valueText(committed, view.max)}`;
};

/** 星轨：交互态是滑杆控件,只读/禁用态是图片语义 */
const RatingTrack = ({
  controller,
  view,
  children,
}: {
  controller: ReturnType<typeof useRating>;
  view: RatingView;
  children: ReactNode;
}) => {
  const trackClass = cn(
    "inline-flex items-center gap-0.5 rounded-sm outline-none",
    view.interactive &&
      "cursor-pointer focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
    view.disabled && "cursor-not-allowed opacity-50",
  );
  return (
    // 复合滑杆控件:星位渲染/半星精度/悬停预览无法用原生 input[type=range] 承载,
    // slider/img 角色与 aria-valuenow 经下方 spread 注入,遵循 WAI-ARIA APG slider 模式。
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/prefer-tag-over-role, jsx-a11y/role-has-required-aria-props, jsx-a11y/role-supports-aria-props
    <div
      data-slot="rating-track"
      role={view.interactive ? "slider" : "img"}
      className={trackClass}
      aria-label={trackLabel(view, controller.committed)}
      aria-labelledby={view.ariaLabelledby}
      aria-describedby={view.ariaDescribedby}
      {...(view.interactive ? sliderAria(controller.committed, view) : {})}
      aria-disabled={view.disabled || undefined}
      onKeyDown={controller.handleKeyDown}
      onClick={controller.handleClick}
      onMouseMove={controller.handleMouseMove}
      onMouseLeave={controller.handleMouseLeave}
    >
      {children}
    </div>
  );
};

/** 可交互且有 name 时同步隐藏 input，参与原生表单提交 */
const RatingFormInput = ({
  name,
  interactive,
  value,
}: {
  name: string | undefined;
  interactive: boolean;
  value: number;
}) => {
  if (!name || !interactive) return null;
  return <input type="hidden" data-form-value="" name={name} value={value} />;
};

/** 星轨、表单输入与数值标签的组装;从 Rating 拆出控制扁平化后的函数行数 */
const RatingContent = ({
  controller,
  view,
  icon,
  name,
  showValue,
}: {
  controller: ReturnType<typeof useRating>;
  view: RatingView;
  icon: ReactNode;
  name: string | undefined;
  showValue: boolean;
}) => (
  <>
    <RatingTrack controller={controller} view={view}>
      {Array.from({ length: view.max }, (_, index) => (
        <RatingStar
          key={index}
          index={index}
          displayValue={controller.displayValue}
          size={view.size}
          icon={icon}
        />
      ))}
    </RatingTrack>
    <RatingFormInput name={name} interactive={view.interactive} value={controller.committed} />
    {showValue && (
      <span data-slot="rating-value" className={cn(ratingValueVariants({ size: view.size }))}>
        {view.format(controller.displayValue)}
      </span>
    )}
  </>
);

const hasContent = (node: ReactNode) =>
  node !== undefined && node !== null && node !== false && node !== "";

const resolveDescribedBy = (external: string | undefined, errorId: string, invalid: boolean) => {
  const merged = [external, invalid ? errorId : undefined].filter(Boolean).join(" ");
  return merged || undefined;
};

/** 去掉组件自身属性，剩余原生 div 属性透传到根节点 */
const nativeDivProps = ({
  value: _value,
  defaultValue: _defaultValue,
  max: _max,
  step: _step,
  disabled: _disabled,
  readOnly: _readOnly,
  required: _required,
  error: _error,
  name: _name,
  showValue: _showValue,
  size: _size,
  icon: _icon,
  formatValue: _formatValue,
  labels: _labels,
  onValueChange: _onValueChange,
  className: _className,
  "aria-label": _ariaLabel,
  "aria-labelledby": _ariaLabelledby,
  "aria-describedby": _ariaDescribedby,
  ...rest
}: RatingProps) => rest;

const RatingError = ({ id, error }: { id: string; error: ReactNode }) => (
  <p id={id} role="alert" data-slot="rating-error" className="m-0 w-full text-xs text-destructive">
    {error}
  </p>
);

/** 合并默认文案与格式化函数，组装展示配置 */
const useRatingView = (props: RatingProps, errorId: string, invalid: boolean): RatingView => {
  const labels = useMemo(() => ({ ...DEFAULT_RATING_LABELS, ...props.labels }), [props.labels]);
  const disabled = Boolean(props.disabled);
  const readOnly = Boolean(props.readOnly);
  return {
    labels,
    format: props.formatValue ?? formatRatingValue,
    max: props.max ?? 5,
    size: props.size ?? "default",
    interactive: !disabled && !readOnly,
    disabled,
    required: Boolean(props.required),
    ariaLabel: props["aria-label"],
    ariaLabelledby: props["aria-labelledby"],
    ariaDescribedby: resolveDescribedBy(props["aria-describedby"], errorId, invalid),
  };
};

const Rating = (props: RatingProps) => {
  const errorId = useId();
  const invalid = hasContent(props.error);
  const view = useRatingView(props, errorId, invalid);
  const controller = useRating({
    value: props.value,
    defaultValue: props.defaultValue ?? 0,
    max: view.max,
    step: props.step ?? 1,
    interactive: view.interactive,
    onValueChange: props.onValueChange,
  });
  const rootRef = useRatingFormReset(props.value !== undefined, controller.reset);

  return (
    <div
      data-slot="rating"
      data-invalid={invalid ? "" : undefined}
      ref={rootRef}
      className={cn(ratingVariants({ size: view.size }), invalid && "flex-wrap", props.className)}
      {...nativeDivProps(props)}
    >
      <RatingContent
        controller={controller}
        view={view}
        icon={props.icon ?? null}
        name={props.name}
        showValue={Boolean(props.showValue)}
      />
      {invalid && <RatingError id={errorId} error={props.error} />}
    </div>
  );
};

export { Rating };
