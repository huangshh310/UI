"use client";

/**
 * OtpCodeInput：六位验证码输入框逐格弹出数字并自动跳格，填满后触发波浪校验，通过变绿失败则震动清空。
 */
import { UxElement } from "../ux-element/index.js";
import { OTP_CODE_INPUT_SPEC } from "./otp-code-input.data.js";
import type { OtpCodeInputProps } from "./otp-code-input.types.js";

export const OtpCodeInput = (props: OtpCodeInputProps) => (
  <UxElement spec={OTP_CODE_INPUT_SPEC} {...props} />
);
