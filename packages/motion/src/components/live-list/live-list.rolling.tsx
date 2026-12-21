"use client";

import { motion, useReducedMotion } from "motion/react";
import { LIVE_LIST_DIGIT_SPRING, LIVE_LIST_PIE_SPRING } from "./live-list.variants.js";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

const DIGIT_WIDTH_EM: Record<number, number> = {
  0: 0.64,
  1: 0.46,
  2: 0.6,
  3: 0.61,
  4: 0.63,
  5: 0.6,
  6: 0.62,
  7: 0.56,
  8: 0.62,
  9: 0.62,
};

interface RollingDigitProps {
  digit: number;
  proportional: boolean;
  reduced: boolean;
}

const RollingDigit = ({ digit, proportional, reduced }: RollingDigitProps) => {
  const width = proportional ? `${DIGIT_WIDTH_EM[digit] ?? 0.62}em` : "1ch";
  const transition = reduced ? { duration: 0 } : LIVE_LIST_DIGIT_SPRING;
  return (
    <motion.span
      aria-hidden="true"
      className="relative inline-block h-[1.25em] overflow-hidden align-top"
      animate={{ width }}
      initial={false}
      transition={transition}
    >
      <motion.span
        className="flex flex-col items-center leading-[1.25em]"
        animate={{ y: `${-digit * 10}%` }}
        initial={false}
        transition={transition}
      >
        {DIGITS.map((d) => (
          <span key={d} className="block h-[1.25em] leading-[1.25em]">
            {d}
          </span>
        ))}
      </motion.span>
    </motion.span>
  );
};

export interface LiveRollingTextProps {
  value: number | string;
  proportional?: boolean;
  className?: string;
}

export const LiveRollingText = ({
  value,
  proportional = false,
  className,
}: LiveRollingTextProps) => {
  const reduced = Boolean(useReducedMotion());
  const chars = String(value).split("");
  return (
    <span className={className}>
      <span className="sr-only">{value}</span>
      <span
        aria-hidden="true"
        className={
          proportional ? "inline-flex items-baseline" : "inline-flex items-baseline tabular-nums"
        }
      >
        {chars.map((char, idx) => {
          const digit = Number(char);
          if (char >= "0" && char <= "9" && Number.isInteger(digit)) {
            return (
              <RollingDigit
                key={`d-${chars.length - idx}`}
                digit={digit}
                proportional={proportional}
                reduced={reduced}
              />
            );
          }
          return (
            <span key={`c-${idx}`} className="inline-block leading-[1.25em]">
              {char}
            </span>
          );
        })}
      </span>
    </span>
  );
};

export interface LiveProgressPieProps {
  done: number;
  total: number;
}

const PIE_RADIUS = 2.25;
const PIE_CIRCUMFERENCE = 2 * Math.PI * PIE_RADIUS;

export const LiveProgressPie = ({ done, total }: LiveProgressPieProps) => {
  const reduced = Boolean(useReducedMotion());
  const ratio = total > 0 ? Math.min(1, Math.max(0, done / total)) : 0;
  const dashOffset = PIE_CIRCUMFERENCE * (1 - ratio);

  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      aria-hidden="true"
      className="shrink-0 -rotate-90 text-muted-foreground"
    >
      <circle
        cx="6"
        cy="6"
        r="5.25"
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.35}
        strokeWidth={1.5}
      />
      <motion.circle
        cx="6"
        cy="6"
        r={PIE_RADIUS}
        fill="none"
        stroke="currentColor"
        strokeWidth={4.5}
        strokeDasharray={PIE_CIRCUMFERENCE}
        initial={false}
        animate={{ strokeDashoffset: dashOffset }}
        transition={reduced ? { duration: 0 } : LIVE_LIST_PIE_SPRING}
      />
    </svg>
  );
};
