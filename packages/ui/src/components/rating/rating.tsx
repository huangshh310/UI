"use client";

/**
 * Rating:星级评分输入与展示。
 *
 * 设计融合 reui Rating 的表面模型(底星 + 覆盖层宽度裁切实现分数填充)
 * 与 WAI-ARIA slider 的键盘契约;交互状态机在 use-rating.ts。
 * 表单参与通过隐藏 input 同步当前值,禁用态遵循原生规范不提交。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, type ReactNode } from "react";
import { DEFAULT_RATING_LABELS, formatRatingValue } from "./rating.model.js";
import type { RatingLabels, RatingProps } from "./rating.types.js";
import { ratingStarVariants, ratingValueVariants, ratingVariants } from "./rating.variants.js";
import { useRating, useRatingFormReset } from "./use-rating.js";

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
