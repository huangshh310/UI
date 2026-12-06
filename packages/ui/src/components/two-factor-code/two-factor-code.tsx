"use client";

/**
 * TwoFactorCode：新设备登录时的数字匹配确认框，伴随心跳定位点与倒计时圆环，选对匹配数字即可核准放行。
 */
import { UxElement } from "../ux-element/index.js";
import { TWO_FACTOR_CODE_SPEC } from "./two-factor-code.data.js";
import type { TwoFactorCodeProps } from "./two-factor-code.types.js";

export const TwoFactorCode = (props: TwoFactorCodeProps) => (
  <UxElement spec={TWO_FACTOR_CODE_SPEC} {...props} />
);
