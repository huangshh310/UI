"use client";

/**
 * RevealFooter：幕布揭幕式固定页脚在滚至页面底端时由正文上移露出，伴随品牌字标浮现并提供带即时校验的订阅框。
 */
import { UxElement } from "../ux-element/index.js";
import { REVEAL_FOOTER_SPEC } from "./reveal-footer.data.js";
import type { RevealFooterProps } from "./reveal-footer.types.js";

export const RevealFooter = (props: RevealFooterProps) => (
  <UxElement spec={REVEAL_FOOTER_SPEC} {...props} />
);
