"use client";

/**
 * CurrencyInputTick：仅让变动数字从下方弹入并自动插入千分位的转账金额框，超额时整行变红抖动并锁定发送。
 */
import { UxElement } from "../ux-element/index.js";
import { CURRENCY_INPUT_TICK_SPEC } from "./currency-input-tick.data.js";
import type { CurrencyInputTickProps } from "./currency-input-tick.types.js";

export const CurrencyInputTick = (props: CurrencyInputTickProps) => (
  <UxElement spec={CURRENCY_INPUT_TICK_SPEC} {...props} />
);
