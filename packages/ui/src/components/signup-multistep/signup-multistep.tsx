"use client";

/**
 * SignupMultistep：每次仅展示一题的分步注册流程，回答后收起为顶部摘要胶囊且支持点击回跳修改。
 */
import { UxElement } from "../ux-element/index.js";
import { SIGNUP_MULTISTEP_SPEC } from "./signup-multistep.data.js";
import type { SignupMultistepProps } from "./signup-multistep.types.js";

export const SignupMultistep = (props: SignupMultistepProps) => (
  <UxElement spec={SIGNUP_MULTISTEP_SPEC} {...props} />
);
