/** PasswordInput 的样式定义与默认文案。 */
import type { PasswordInputLabels } from "./password-input.types.js";

export const PASSWORD_INPUT_ROOT_CLASS = "flex w-full flex-col gap-1.5 font-sans";
export const PASSWORD_INPUT_LABEL_CLASS = "text-[13px] font-medium tracking-tight text-foreground";

/** 显隐按钮的默认无障碍文案 */
export const DEFAULT_PASSWORD_INPUT_LABELS: PasswordInputLabels = {
  show: "显示密码",
  hide: "隐藏密码",
};
