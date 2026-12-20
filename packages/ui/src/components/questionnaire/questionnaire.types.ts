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

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface QuestionnaireLabels {
  /** 下一步按钮文案 */
  next: string;
  /** 上一步按钮文案 */
  prev: string;
  /** 跳过按钮文案 */
  skip: string;
  /** 提交按钮文案 */
  submit: string;
  /** 必填题空答时的默认错误文案 */
  required: string;
  /** 步骤计数模板 */
  stepCounter: (current: number, total: number) => string;
  /** 自由填写输入框占位文案 */
  writeInPlaceholder: string;
  /** 自由填写输入框无障碍名称 */
  writeInAriaLabel: string;
  /** 默认完成态标题 */
  doneTitle: string;
  /** 无可用题目时的空态提示 */
  empty: string;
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
  /** 受控当前步骤序号（在可见题目序列中，从 0 开始） */
  step?: number;
  /** 非受控初始步骤序号（在可见题目序列中，从 0 开始） */
  defaultStep?: number;
  /** 步骤切换回调 */
  onStepChange?: (step: number) => void;
  /** 提交回调（全部校验通过后触发） */
  onSubmit?: (answers: QuestionnaireAnswers) => void;
  /** 禁用整个问卷的输入、快捷键与导航操作 */
  disabled?: boolean;
  /** 只读模式：可翻阅题目但禁止修改答案与提交 */
  readOnly?: boolean;
  /** 全局必填开关，默认 true（单题仍可用 optional 覆盖） */
  required?: boolean;
  /** 外部错误提示；提供时以 role="alert" 展示并标记 aria-invalid */
  error?: ReactNode;
  /** 初始题目序号（兼容别名，优先使用 defaultStep） */
  initialStep?: number;
  /** 覆盖组件内部全部文案 */
  labels?: Partial<QuestionnaireLabels>;
  /** 下一步按钮文案（兼容别名，优先使用 labels.next） */
  nextLabel?: string;
  /** 上一步按钮文案（兼容别名，优先使用 labels.prev） */
  prevLabel?: string;
  /** 跳过按钮文案（兼容别名，优先使用 labels.skip） */
  skipLabel?: string;
  /** 提交按钮文案（兼容别名，优先使用 labels.submit） */
  submitLabel?: string;
  /** 必填题空答时的错误文案（兼容别名，优先使用 labels.required） */
  requiredMessage?: string;
  /** 提交完成后的内容，默认渲染内置完成态 */
  children?: ReactNode | ((answers: QuestionnaireAnswers) => ReactNode);
}
