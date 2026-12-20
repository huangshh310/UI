import type { ComponentProps, InputHTMLAttributes, ReactNode } from "react";

export type StepperFormSurface = "clean" | "classic";

export interface StepperRenderContext<V> {
  values: V;
  setValues: (updater: Partial<V> | ((prev: V) => V)) => void;
  errors: Record<string, string>;
  goTo: (stepIndex: number) => void;
  next: () => void;
}

export interface StepperStepConfig<V> {
  id: string;
  title: string;
  heading?: string;
  description?: string;
  render: (ctx: StepperRenderContext<V>) => ReactNode;
  validate?: (values: V) => Record<string, string> | undefined;
}

/** StepperForm 内部生成的全部文案；含变量的文案为函数 */
export interface StepperFormLabels {
  /** 未传 title 时表单的无障碍名称 */
  form: string;
  back: string;
  continue: string;
  /** 末步提交按钮 */
  submit: string;
  submitting: string;
  /** onComplete 抛出非 Error 值时的提示 */
  submitError: string;
  /** 窄屏步骤提示 */
  stepProgress: (current: number, total: number, title: string) => string;
}

export interface StepperFormProps<V> extends Omit<ComponentProps<"article">, "title"> {
  /** 步骤配置：标题、校验函数与内容渲染器 */
  steps: StepperStepConfig<V>[];
  /** 受控的表单值 */
  values?: V;
  /** 非受控的初始表单值；受控时作为 reset 的回退值 */
  defaultValues: V;
  /** 表单值变化时触发 */
  onValuesChange?: (values: V) => void;
  /** 末步提交；返回 Promise 时展示提交中状态，抛错时展示错误提示 */
  onComplete?: (values: V) => void | Promise<void>;
  /** 受控的当前步骤索引 */
  step?: number;
  /** 非受控的初始步骤索引 */
  defaultStep?: number;
  onStepChange?: (step: number) => void;
  /** 禁用步骤跳转与全部导航按钮 */
  disabled?: boolean;
  /** 提交成功后的结果视图；未提供时提交后停留在末步 */
  success?: (values: V, reset: () => void) => ReactNode;
  surface?: StepperFormSurface;
  /** 表单的无障碍名称 */
  title?: string;
  /** 覆盖组件内部文案 */
  labels?: Partial<StepperFormLabels>;
}

export interface StepperFieldLabels {
  /** 选填字段的标记文字 */
  optional: string;
}

export interface StepperFieldProps {
  name: string;
  label: string;
  hint?: string;
  optional?: boolean;
  error?: string;
  children: ReactNode;
  labels?: Partial<StepperFieldLabels>;
}

export interface StepperInputProps extends InputHTMLAttributes<HTMLInputElement> {
  prefix?: string;
}

export interface StepperTagsLabels {
  /** 输入框的无障碍名称 */
  input: string;
  /** 移除按钮的无障碍名称 */
  remove: (item: string) => string;
  /** 达到上限时的提示 */
  maxReached: (max: number) => string;
  /** 默认邮箱校验：超长提示 */
  tooLong: string;
  /** 默认邮箱校验：格式错误提示 */
  invalid: string;
}

export interface StepperTagsProps {
  value: string[];
  onChange: (next: string[]) => void;
  /** 返回错误文案以阻止添加；默认按邮箱格式校验 */
  validate?: (item: string) => string | null;
  max?: number;
  placeholder?: string;
  disabled?: boolean;
  labels?: Partial<StepperTagsLabels>;
}

export interface StepperChoiceOption {
  value: string;
  title: string;
  aside?: string;
  description?: string;
  badge?: string;
}

export interface StepperChoicesProps {
  value: string;
  onChange: (next: string) => void;
  options: readonly StepperChoiceOption[];
  label: string;
}

export interface StepperReviewRow {
  label: string;
  value: ReactNode;
  step?: number;
}

export interface StepperReviewLabels {
  /** 回跳修改按钮 */
  edit: string;
}

export interface StepperReviewProps {
  rows: readonly StepperReviewRow[];
  /** 提供时每行渲染回跳修改按钮 */
  onEdit?: (step: number) => void;
  labels?: Partial<StepperReviewLabels>;
}

export interface StepperSuccessProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}
