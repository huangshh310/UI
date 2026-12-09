"use client";

/**
 * Rating:星级评分输入与展示。
 *
 * 设计融合 reui Rating 的表面模型(底星 + 覆盖层宽度裁切实现分数填充)
 * 与 WAI-ARIA slider 的键盘契约;交互状态机在 use-rating.ts。
 * 表单参与通过隐藏 input 同步当前值,禁用态遵循原生规范不提交。
 */
import { cn } from "@matt-ui/utils";
import type { RatingProps } from "./rating.types.js";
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
  icon: React.ReactNode;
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

/** slider 态的 ARIA 属性集;img 态在外层单独组装 */
const sliderAria = (committed: number, max: number) =>
  ({
    tabIndex: 0,
    "aria-valuemin": 0,
    "aria-valuemax": max,
    "aria-valuenow": committed,
    "aria-valuetext": `${committed} / ${max}`,
  }) as const;

/** 星轨：交互态是滑杆控件,只读/禁用态是图片语义 */
const RatingTrack = ({
  controller,
  interactive,
  disabled,
  ariaLabel,
  ariaLabelledby,
  ariaDescribedby,
  max,
  children,
}: {
  controller: ReturnType<typeof useRating>;
  interactive: boolean;
  disabled: boolean;
  ariaLabel: string | undefined;
  ariaLabelledby: string | undefined;
  ariaDescribedby: string | undefined;
  max: number;
  children: React.ReactNode;
}) => {
  const trackClass = cn(
    "inline-flex items-center gap-0.5 rounded-sm outline-none",
    interactive && "cursor-pointer focus-visible:ring-1 focus-visible:ring-ring",
    disabled && "cursor-not-allowed opacity-50",
  );
  return (
    // 复合滑杆控件:星位渲染/半星精度/悬停预览无法用原生 input[type=range] 承载,
    // slider/img 角色与 aria-valuenow 经下方 spread 注入,遵循 WAI-ARIA APG slider 模式。
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/prefer-tag-over-role, jsx-a11y/role-has-required-aria-props, jsx-a11y/role-supports-aria-props
    <div
      data-slot="rating-track"
      role={interactive ? "slider" : "img"}
      className={trackClass}
      aria-label={
        ariaLabel ??
        (ariaLabelledby
          ? undefined
          : interactive
            ? "评分"
            : `评分 ${controller.committed} / ${max}`)
      }
      aria-labelledby={ariaLabelledby}
      aria-describedby={ariaDescribedby}
      {...(interactive ? sliderAria(controller.committed, max) : {})}
      aria-disabled={disabled || undefined}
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

/** 尾部的一位小数数值标签 */
const RatingValueText = ({
  visible,
  displayValue,
  size,
}: {
  visible: boolean;
  displayValue: number;
  size: NonNullable<RatingProps["size"]>;
}) => {
  if (!visible) return null;
  return (
    <span data-slot="rating-value" className={cn(ratingValueVariants({ size }))}>
      {displayValue.toFixed(1)}
    </span>
  );
};

/** 星轨、表单输入与数值标签的组装;从 Rating 拆出控制扁平化后的函数行数 */
const RatingContent = ({
  controller,
  interactive,
  disabled,
  ariaLabel,
  ariaLabelledby,
  ariaDescribedby,
  max,
  size,
  icon,
  name,
  showValue,
}: {
  controller: ReturnType<typeof useRating>;
  interactive: boolean;
  disabled: boolean;
  ariaLabel: string | undefined;
  ariaLabelledby: string | undefined;
  ariaDescribedby: string | undefined;
  max: number;
  size: NonNullable<RatingProps["size"]>;
  icon: React.ReactNode;
  name: string | undefined;
  showValue: boolean;
}) => (
  <>
    <RatingTrack
      controller={controller}
      interactive={interactive}
      disabled={disabled}
      ariaLabel={ariaLabel}
      ariaLabelledby={ariaLabelledby}
      ariaDescribedby={ariaDescribedby}
      max={max}
    >
      {Array.from({ length: max }, (_, index) => (
        <RatingStar
          key={index}
          index={index}
          displayValue={controller.displayValue}
          size={size}
          icon={icon}
        />
      ))}
    </RatingTrack>
    <RatingFormInput name={name} interactive={interactive} value={controller.committed} />
    <RatingValueText visible={showValue} displayValue={controller.displayValue} size={size} />
  </>
);

const Rating = ({
  value,
  defaultValue = 0,
  max = 5,
  step = 1,
  disabled = false,
  readOnly = false,
  name,
  showValue = false,
  size: sizeProp,
  icon,
  onValueChange,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  "aria-describedby": ariaDescribedby,
  ...props
}: RatingProps) => {
  const size = sizeProp ?? "default";
  const interactive = !disabled && !readOnly;
  const controller = useRating({ value, defaultValue, max, step, interactive, onValueChange });
  const rootRef = useRatingFormReset(value !== undefined, controller.reset);

  return (
    <div
      data-slot="rating"
      ref={rootRef}
      className={cn(ratingVariants({ size }), className)}
      {...props}
    >
      <RatingContent
        controller={controller}
        interactive={interactive}
        disabled={disabled}
        ariaLabel={ariaLabel}
        ariaLabelledby={ariaLabelledby}
        ariaDescribedby={ariaDescribedby}
        max={max}
        size={size}
        icon={icon ?? null}
        name={name}
        showValue={showValue}
      />
    </div>
  );
};

export { Rating };
