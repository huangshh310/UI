"use client";

/**
 * CookieConsent：底部升起的 Cookie 设置横幅，展开可调分析与营销开关，保存后咬碎曲奇并留存左下角按钮。
 */
import { UxElement } from "../ux-element/index.js";
import { COOKIE_CONSENT_SPEC } from "./cookie-consent.data.js";
import type { CookieConsentProps } from "./cookie-consent.types.js";

export const CookieConsent = (props: CookieConsentProps) => (
  <UxElement spec={COOKIE_CONSENT_SPEC} {...props} />
);
