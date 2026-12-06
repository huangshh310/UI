"use client";

/**
 * TermsAgreement：支持全选联动与半选状态的条款同意表，勾选全部必选项后确认按钮自左向右填充激活。
 */
import { UxElement } from "../ux-element/index.js";
import { TERMS_AGREEMENT_SPEC } from "./terms-agreement.data.js";
import type { TermsAgreementProps } from "./terms-agreement.types.js";

export const TermsAgreement = (props: TermsAgreementProps) => (
  <UxElement spec={TERMS_AGREEMENT_SPEC} {...props} />
);
