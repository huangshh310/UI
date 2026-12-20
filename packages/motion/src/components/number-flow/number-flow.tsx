"use client";

/**
 * NumberFlow：按位独立垂直滚动的等宽数字过渡组件。
 * 随数值增减自动切换上滚/下滚方向，启用 tabular-nums 与边缘柔化遮罩防止横向抖动。
 */
import { cn } from "@matt-ui/utils";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import type { NumberFlowProps } from "./number-flow.types.js";
import {
  NUMBER_FLOW_DIGIT_SLOT_CLASS,
  NUMBER_FLOW_DIGIT_SPRING,
  NUMBER_FLOW_PREFIX_CLASS,
  NUMBER_FLOW_ROOT_BASE,
  NUMBER_FLOW_SIZE_CLASSES,
  NUMBER_FLOW_SUFFIX_CLASS,
  NUMBER_FLOW_TREND_CLASSES,
} from "./number-flow.variants.js";

const NUMBER_FLOW_DEFAULTS = {
  locales: "zh-CN",
  size: "md",
  trend: "neutral",
} as const;

interface DigitSlotProps {
  char: string;
  slotKey: string;
  direction: number;
  reduced: boolean;
}

const DigitSlot = ({ char, slotKey, direction, reduced }: DigitSlotProps) => {
  if (!/\d/.test(char)) {
    return <span className="inline-block">{char}</span>;
  }
  const enterY = reduced ? "0%" : direction >= 0 ? "72%" : "-72%";
  const exitY = reduced ? "0%" : direction >= 0 ? "-72%" : "72%";

  return (
    <span className={NUMBER_FLOW_DIGIT_SLOT_CLASS}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={`${slotKey}-${char}`}
          initial={{ y: enterY, opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: exitY, opacity: 0 }}
          transition={reduced ? { duration: 0 } : NUMBER_FLOW_DIGIT_SPRING}
          className="inline-block"
        >
          {char}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};

const useRollDirection = (value: number): number => {
  const [track, setTrack] = useState({ value, direction: 1 });
  if (!Object.is(track.value, value)) {
    setTrack({ value, direction: value >= track.value ? 1 : -1 });
  }
  return track.direction;
};

const NumberFlowDigits = ({
  chars,
  prefix,
  suffix,
  direction,
  reduced,
}: {
  chars: string[];
  prefix?: string;
  suffix?: string;
  direction: number;
  reduced: boolean;
}) => (
  <span data-slot="number-flow-digits" aria-hidden="true" className="inline-flex items-baseline">
    {prefix && <span className={NUMBER_FLOW_PREFIX_CLASS}>{prefix}</span>}
    {chars.map((char, idx) => (
      <DigitSlot
        key={`${chars.length - idx}`}
        slotKey={`${chars.length - idx}`}
        char={char}
        direction={direction}
        reduced={reduced}
      />
    ))}
    {suffix && <span className={NUMBER_FLOW_SUFFIX_CLASS}>{suffix}</span>}
  </span>
);

const useFormattedNumber = (
  safeValue: number,
  locales: string,
  format: NumberFlowProps["format"],
  formatValue: NumberFlowProps["formatValue"],
) =>
  useMemo(
    () =>
      formatValue
        ? formatValue(safeValue)
        : new Intl.NumberFormat(locales, format).format(safeValue),
    [formatValue, locales, format, safeValue],
  );

export const NumberFlow = (props: NumberFlowProps) => {
  const {
    value,
    locales = NUMBER_FLOW_DEFAULTS.locales,
    size = NUMBER_FLOW_DEFAULTS.size,
    trend = NUMBER_FLOW_DEFAULTS.trend,
    format,
    formatValue,
    prefix,
    suffix,
    className,
    ...rest
  } = props;
  const safeValue = Number.isFinite(value) ? value : 0;
  const reduced = Boolean(useReducedMotion());
  const direction = useRollDirection(safeValue);
  const formatted = useFormattedNumber(safeValue, locales, format, formatValue);

  return (
    <MotionConfig reducedMotion="user">
      <span
        {...rest}
        data-slot="number-flow"
        data-size={size}
        data-trend={trend}
        className={cn(
          NUMBER_FLOW_ROOT_BASE,
          NUMBER_FLOW_SIZE_CLASSES[size],
          NUMBER_FLOW_TREND_CLASSES[trend],
          className,
        )}
      >
        <span data-slot="number-flow-label" className="sr-only">
          {prefix}
          {formatted}
          {suffix}
        </span>
        <NumberFlowDigits
          chars={[...formatted]}
          prefix={prefix}
          suffix={suffix}
          direction={direction}
          reduced={reduced}
        />
      </span>
    </MotionConfig>
  );
};
