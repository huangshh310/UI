"use client";

/**
 * EmptyOnboarding：工作区首次启动空状态界面，轻盈漂浮的文件夹在创建首个项目时会吸入文档并绽放星光。
 */
import { UxElement } from "../ux-element/index.js";
import { EMPTY_ONBOARDING_SPEC } from "./empty-onboarding.data.js";
import type { EmptyOnboardingProps } from "./empty-onboarding.types.js";

export const EmptyOnboarding = (props: EmptyOnboardingProps) => (
  <UxElement spec={EMPTY_ONBOARDING_SPEC} {...props} />
);
