// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * RollingNumber：逐位垂直滚动的数字。
 * 每一位是 1em 高的 overflow-hidden 列，内部 0–9 数字条按 translateY 滚动；
 * 位数变化时新增高位自然滚入。prefers-reduced-motion 下取消滚动过渡。
 */

import { cn } from "@/lib/utils";
import { type ComponentProps } from "react";

/**
 * RollingNumber 的公开属性：逐位垂直滚动的非负整数。
 */
export interface RollingNumberProps extends Omit<ComponentProps<"span">, "children"> {
  /** 展示的非负整数；小数取整、负值归零 */
  value: number;
}
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export const RollingNumber = ({ value, className, ...rest }: RollingNumberProps) => {
  const chars = String(Math.max(0, Math.trunc(value))).split("");
  const length = chars.length;
  return (
    <span
      aria-hidden="true"
      data-slot="rolling-number"
      className={cn("inline-flex items-baseline leading-none tabular-nums", className)}
      {...rest}
    >
      {chars.map((char, index) => (
        <span
          key={length - index}
          data-slot="rolling-number-column"
          className="inline-flex h-[1em] w-[1ch] items-start justify-center overflow-hidden"
        >
          <span
            data-slot="rolling-number-strip"
            className="flex flex-col transition-transform duration-(--ui-duration-slow) ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{ transform: `translateY(-${Number(char)}em)` }}
          >
            {DIGITS.map((digit) => (
              <span key={digit} className="h-[1em] leading-none">
                {digit}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
};
