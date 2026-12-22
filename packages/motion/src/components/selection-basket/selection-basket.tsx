"use client";

/**
 * SelectionBasket：底部/顶部悬浮多选操作浮舱，使用 motion AnimatePresence 提供弹性进出场与计数跳动。
 */
import { cn } from "@matt-ui/utils";
import { X } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useMemo } from "react";
import { DEFAULT_SELECTION_BASKET_LABELS } from "./selection-basket.model.js";
import type {
  SelectionBasketAction,
  SelectionBasketLabels,
  SelectionBasketProps,
  SelectionBasketSize,
  SelectionBasketVariant,
} from "./selection-basket.types.js";
import {
  BASKET_ACTION_TONE,
  BASKET_DOCK_SIZE,
  BASKET_DOCK_VARIANT,
  BASKET_INVERTED_ACTION_TONE,
  BASKET_POSITION_CLASS,
} from "./selection-basket.variants.js";

const BasketActionRow = ({
  actions,
  variant,
  size,
  clearLabel,
  onClear,
}: {
  actions: SelectionBasketAction[];
  variant: SelectionBasketVariant;
  size: SelectionBasketSize;
  clearLabel: string;
  onClear?: () => void;
}) => {
  const toneMap = variant === "inverted" ? BASKET_INVERTED_ACTION_TONE : BASKET_ACTION_TONE;
  const btnHeight = size === "sm" ? "h-7 px-2 text-[11px]" : "h-8 px-2.5 text-xs";

  return (
    <div data-slot="selection-basket-actions" className="flex flex-wrap items-center gap-1.5">
      {actions.map((action) => (
        <button
          key={action.id}
          type="button"
          data-slot="selection-basket-action"
          disabled={action.disabled}
          onClick={action.onClick}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-solid font-sans font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] outline-none transition-[background-color,border-color,opacity,transform] duration-(--ui-duration-fast) active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-45",
            btnHeight,
            toneMap[action.tone ?? "default"],
          )}
        >
          {action.icon && <span aria-hidden="true">{action.icon}</span>}
          <span>{action.label}</span>
        </button>
      ))}
      {onClear && (
        <ClearButton variant={variant} size={size} label={clearLabel} onClear={onClear} />
      )}
    </div>
  );
};

const ClearButton = ({
  variant,
  size,
  label,
  onClear,
}: {
  variant: SelectionBasketVariant;
  size: SelectionBasketSize;
  label: string;
  onClear: () => void;
}) => (
  <button
    type="button"
    aria-label={label}
    data-slot="selection-basket-clear"
    onClick={onClear}
    className={cn(
      "inline-flex cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
      size === "sm" ? "size-7" : "size-8",
      variant === "inverted"
        ? "text-background/75 hover:bg-white/12 hover:text-background dark:text-background/70 dark:hover:bg-black/10 dark:hover:text-background"
        : "text-muted-foreground hover:bg-accent/80 hover:text-foreground dark:hover:bg-white/10",
    )}
  >
    <X aria-hidden="true" className="size-3.5" />
  </button>
);

const BasketCounter = ({
  count,
  totalCount,
  variant,
  labels,
  onSelectAll,
}: {
  count: number;
  totalCount?: number;
  variant: SelectionBasketVariant;
  labels: SelectionBasketLabels;
  onSelectAll?: () => void;
}) => (
  <div data-slot="selection-basket-counter" className="flex items-center gap-2 text-xs">
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={count}
        initial={{ scale: 0.72 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 460, damping: 24 }}
        className={cn(
          "inline-flex size-6 items-center justify-center rounded-full font-mono text-xs font-semibold tabular-nums",
          variant === "inverted"
            ? "bg-signal text-signal-foreground"
            : "bg-primary text-primary-foreground",
        )}
      >
        {count}
      </motion.span>
    </AnimatePresence>
    <span className="font-medium">{labels.selected(count)}</span>
    {totalCount !== undefined && onSelectAll && count < totalCount && (
      <button
        type="button"
        data-slot="selection-basket-select-all"
        onClick={onSelectAll}
        className="cursor-pointer rounded border-0 bg-transparent text-xs font-medium text-current underline decoration-current/40 underline-offset-3 outline-none transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {labels.selectAll(totalCount)}
      </button>
    )}
  </div>
);

type BasketDockProps = Required<
  Pick<SelectionBasketProps, "variant" | "size" | "position" | "floating">
> &
  Pick<
    SelectionBasketProps,
    "count" | "totalCount" | "actions" | "onSelectAll" | "onClear" | "className" | "style"
  > & { labels: SelectionBasketLabels };

const BasketDock = (props: BasketDockProps) => {
  const offsetY = props.position === "top" ? -18 : 20;

  return (
    <motion.div
      role="toolbar"
      aria-label={props.labels.toolbar}
      data-slot="selection-basket"
      data-variant={props.variant}
      initial={{ opacity: 0, y: offsetY, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: offsetY * 0.8, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className={cn(
        "inline-flex flex-wrap items-center border border-solid",
        BASKET_DOCK_VARIANT[props.variant],
        BASKET_DOCK_SIZE[props.size],
        props.floating && BASKET_POSITION_CLASS[props.position],
        props.className,
      )}
      style={props.style}
    >
      <BasketCounter
        count={props.count}
        totalCount={props.totalCount}
        variant={props.variant}
        labels={props.labels}
        onSelectAll={props.onSelectAll}
      />
      <BasketActionRow
        actions={props.actions}
        variant={props.variant}
        size={props.size}
        clearLabel={props.labels.clear}
        onClear={props.onClear}
      />
    </motion.div>
  );
};

export const SelectionBasket = ({
  count,
  variant = "default",
  size = "md",
  position = "bottom",
  floating = true,
  labels,
  ...rest
}: SelectionBasketProps) => {
  const text = useMemo(() => ({ ...DEFAULT_SELECTION_BASKET_LABELS, ...labels }), [labels]);
  return (
    <MotionConfig reducedMotion="user">
      <div aria-live="polite" className="sr-only">
        {count > 0 ? text.announce(count) : ""}
      </div>
      <AnimatePresence initial={false}>
        {count > 0 && (
          <BasketDock
            {...rest}
            count={count}
            variant={variant}
            size={size}
            position={position}
            floating={floating}
            labels={text}
          />
        )}
      </AnimatePresence>
    </MotionConfig>
  );
};
