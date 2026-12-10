/**
 * Questionnaire 的类型定义：数据驱动的一屏一题问卷状态机。
 */
import type { ComponentProps, ReactNode } from "react";

export type QuestionType = "single" | "multi" | "text";

export interface QuestionOption {
  value: string;
  label: ReactNode;
  /** 选项补充说明 */
  hint?: ReactNode;
}

/** 答案表：单选/文本为 string，多选为 string[] */
export type QuestionnaireAnswers = Record<string, string | string[] | undefined>;

export interface QuestionItem {
  /** 答案表中的键名 */
  name: string;
  /** 题目标题 */
  title: ReactNode;
  /** 题目描述 */
  description?: ReactNode;
  /** 题型：单选 / 多选 / 文本 */
  type: QuestionType;
  /** 选项列表（single/multi 必填） */
  options?: QuestionOption[];
  /** 可跳过 */
  optional?: boolean;
  /** 单选题附加自由填写行，输入后清空已选选项并以输入值作答 */
  writeIn?: boolean;
  /** 条件分支：返回 false 时本题从流程与计数中剔除 */
  when?: (answers: QuestionnaireAnswers) => boolean;
  /** 跨题校验：返回错误文案则视为失败 */
  validate?: (
    answer: string | string[] | undefined,
    answers: QuestionnaireAnswers,
  ) => string | null;
}

export interface QuestionnaireProps extends Omit<ComponentProps<"div">, "onSubmit" | "children"> {
  /** 题目列表 */
  questions: QuestionItem[];
  /** 受控答案表 */
  answers?: QuestionnaireAnswers;
  /** 初始答案表 */
  defaultAnswers?: QuestionnaireAnswers;
  /** 答案变化回调（携带完整答案表） */
  onAnswersChange?: (answers: QuestionnaireAnswers) => void;
  /** 提交回调（全部校验通过后触发） */
  onSubmit?: (answers: QuestionnaireAnswers) => void;
  /** 初始题目序号（在可见题目序列中，从 0 开始） */
  initialStep?: number;
  /** 下一步按钮文案 */
  nextLabel?: string;
  /** 上一步按钮文案 */
  prevLabel?: string;
  /** 跳过按钮文案 */
  skipLabel?: string;
  /** 提交按钮文案 */
  submitLabel?: string;
  /** 必填题空答时的错误文案 */
  requiredMessage?: string;
  /** 提交完成后的内容，默认渲染内置完成态 */
  children?: ReactNode | ((answers: QuestionnaireAnswers) => ReactNode);
}
