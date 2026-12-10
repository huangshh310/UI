/**
 * Questionnaire 的键盘交互：字母快捷键选中选项、Enter 推进（文本输入与按钮除外）。
 */
import type { KeyboardEvent } from "react";
import type { QuestionnaireFlow } from "./questionnaire-flow.js";
import type { QuestionItem } from "./questionnaire.types.js";

/** 判断焦点是否落在文本输入类控件上（此时字母/Enter 归输入框处理） */
export const isTextEntryTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  if (target.tagName === "TEXTAREA") return true;
  if (target instanceof HTMLInputElement) {
    return target.type !== "radio" && target.type !== "checkbox" && target.type !== "button";
  }
  return target.isContentEditable;
};

export interface QuestionnaireKeyActions {
  /** 按序号选择/切换选项（0 基），返回是否有该选项 */
  selectOption: (index: number) => boolean;
  /** 推进或提交 */
  advance: () => void;
}

export const handleQuestionnaireKeyDown = (
  event: KeyboardEvent<HTMLElement>,
  actions: QuestionnaireKeyActions,
) => {
  const target = event.target;
  if (isTextEntryTarget(target)) return;

  if (/^[a-zA-Z]$/.test(event.key)) {
    const index = event.key.toLowerCase().charCodeAt(0) - 97;
    if (actions.selectOption(index)) event.preventDefault();
    return;
  }

  if (event.key === "Enter") {
    if (target instanceof HTMLElement && target.tagName === "BUTTON") return;
    event.preventDefault();
    actions.advance();
  }
};

/** 生成字母快捷键的选项选择/切换动作（单选覆盖、多选切换） */
export const createSelectOption = (question: QuestionItem | undefined, flow: QuestionnaireFlow) => {
  const options = question?.options ?? [];
  return (optionIndex: number): boolean => {
    const option = options[optionIndex];
    if (!option || !question || question.type === "text") return false;
    const answer = flow.answers[question.name];
    if (question.type === "multi") {
      const list = Array.isArray(answer) ? answer : [];
      flow.setAnswer(
        question.name,
        list.includes(option.value)
          ? list.filter((entry) => entry !== option.value)
          : [...list, option.value],
      );
    } else {
      flow.setAnswer(question.name, option.value);
    }
    flow.setError(null);
    return true;
  };
};
