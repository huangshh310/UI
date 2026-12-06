"use client";

/**
 * TermsScrollConsent：阅读进度随条款滚动填充边框，滑到底部后解锁必选勾选框并依次勾亮同意按钮。
 */
import { UxElement } from "../ux-element/index.js";
import { TERMS_SCROLL_CONSENT_SPEC } from "./terms-scroll-consent.data.js";
import type { TermsScrollConsentProps } from "./terms-scroll-consent.types.js";

export const TermsScrollConsent = (props: TermsScrollConsentProps) => (
  <UxElement spec={TERMS_SCROLL_CONSENT_SPEC} {...props} />
);
