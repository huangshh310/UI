/**
 * StepperForm 的默认文案与默认校验。
 */
import type {
  StepperFieldLabels,
  StepperFormLabels,
  StepperReviewLabels,
  StepperTagsLabels,
} from "./stepper-form.types.js";

export const DEFAULT_STEPPER_FORM_LABELS: StepperFormLabels = {
  form: "多步骤表单",
  back: "上一步",
  continue: "继续",
  submit: "完成创建",
  submitting: "提交中…",
  submitError: "提交失败，请重试",
  stepProgress: (current, total, title) => `步骤 ${current} / ${total} · ${title}`,
};

export const DEFAULT_STEPPER_FIELD_LABELS: StepperFieldLabels = { optional: "选填" };

export const DEFAULT_STEPPER_TAGS_LABELS: StepperTagsLabels = {
  input: "添加邮箱标签",
  remove: (item) => `移除 ${item}`,
  maxReached: (max) => `最多添加 ${max} 项`,
  tooLong: "邮箱地址过长",
  invalid: "邮箱格式不正确",
};

export const DEFAULT_STEPPER_REVIEW_LABELS: StepperReviewLabels = { edit: "修改" };

/** 默认邮箱格式校验：返回错误文案或 null */
export function validateEmail(
  raw: string,
  labels: Pick<StepperTagsLabels, "tooLong" | "invalid">,
): string | null {
  const trimmed = raw.trim();
  if (trimmed.length > 120) return labels.tooLong;
  const at = trimmed.indexOf("@");
  const dot = at > 0 ? trimmed.indexOf(".", at + 2) : -1;
  if (at <= 0 || dot <= at + 1 || dot >= trimmed.length - 1 || trimmed.includes(" ")) {
    return labels.invalid;
  }
  return null;
}
