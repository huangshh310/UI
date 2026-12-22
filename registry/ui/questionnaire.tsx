// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Check, CircleAlert } from "lucide-react";
import { type ComponentProps, type KeyboardEvent, type ReactNode, useMemo, useState } from "react";

export const QUESTIONNAIRE_ROOT_CLASS =
  "flex w-full flex-col gap-4 rounded-2xl border border-solid border-border/80 bg-card p-5 font-sans text-foreground shadow-xs dark:border-white/12";

export const QUESTIONNAIRE_PROGRESS_CLASS = "flex items-center gap-3";

export const QUESTIONNAIRE_SEGMENTS_CLASS = "flex flex-1 gap-1";

export const QUESTIONNAIRE_SEGMENT_BASE_CLASS =
  "h-1 flex-1 rounded-full transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none";

export const QUESTIONNAIRE_SEGMENT_FILLED_CLASS = "bg-primary";

export const QUESTIONNAIRE_SEGMENT_EMPTY_CLASS = "bg-foreground/10 dark:bg-foreground/15";

export const QUESTIONNAIRE_COUNTER_CLASS =
  "shrink-0 text-xs whitespace-nowrap text-muted-foreground tabular-nums";

export const QUESTIONNAIRE_FIELDSET_CLASS = "m-0 flex min-w-0 flex-col gap-3 border-0 p-0";

export const QUESTIONNAIRE_TITLE_CLASS = "text-[15px] leading-6 font-medium text-foreground";

export const QUESTIONNAIRE_DESCRIPTION_CLASS = "text-[13px] leading-5 text-muted-foreground";

export const QUESTIONNAIRE_OPTIONS_CLASS = "flex flex-col gap-1.5";

/** 选项行：行级点击，字母键位徽标在输入指示器之后 */
export const QUESTIONNAIRE_OPTION_CLASS =
  "group flex cursor-pointer items-start gap-2.5 rounded-xl border border-solid border-border/80 px-3 py-2.5 transition-colors duration-(--ui-duration-fast) hover:border-border hover:bg-accent/50 has-checked:border-foreground/30 has-checked:bg-secondary/55 has-focus-visible:ring-2 has-focus-visible:ring-ring motion-reduce:transition-none dark:border-white/12 dark:has-checked:border-white/28 dark:has-checked:bg-white/[0.06]";

export const QUESTIONNAIRE_NATIVE_INPUT_CLASS = "peer sr-only";

export const QUESTIONNAIRE_INDICATOR_BASE_CLASS =
  "mt-0.5 flex size-4 shrink-0 items-center justify-center border border-solid border-input bg-background transition-colors duration-(--ui-duration-fast) peer-checked:border-primary peer-checked:bg-primary motion-reduce:transition-none";

export const QUESTIONNAIRE_INDICATOR_RADIO_CLASS = "rounded-full";

export const QUESTIONNAIRE_INDICATOR_CHECKBOX_CLASS = "rounded-[5px]";

export const QUESTIONNAIRE_INDICATOR_DOT_CLASS =
  "size-1.5 rounded-full bg-primary-foreground opacity-0 transition-opacity duration-(--ui-duration-fast) peer-checked:opacity-100 motion-reduce:transition-none";

export const QUESTIONNAIRE_KEY_HINT_CLASS =
  "mt-px flex size-5 shrink-0 items-center justify-center rounded-md border border-solid border-border/80 font-mono text-[10px] leading-none text-muted-foreground group-has-checked:border-foreground/35 group-has-checked:text-foreground";

export const QUESTIONNAIRE_WRITE_IN_CLASS =
  "h-9 w-full appearance-none rounded-xl border border-solid border-border bg-background px-3 font-sans text-[13px] text-foreground outline-none transition-colors duration-(--ui-duration-fast) placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const QUESTIONNAIRE_TEXT_INPUT_CLASS = QUESTIONNAIRE_WRITE_IN_CLASS;

export const QUESTIONNAIRE_ERROR_CLASS =
  "flex items-center gap-1.5 text-[13px] leading-5 text-destructive";

export const QUESTIONNAIRE_NAV_CLASS = "grid grid-cols-3 items-center gap-2 pt-1";

export const QUESTIONNAIRE_BUTTON_BASE_CLASS =
  "h-8 appearance-none rounded-lg px-3 font-sans text-[13px] font-medium outline-none transition-all duration-(--ui-duration-fast) not-disabled:cursor-pointer focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none";

export const QUESTIONNAIRE_PREV_BUTTON_CLASS =
  "justify-self-start border border-solid border-transparent bg-card shadow-xs text-foreground not-disabled:hover:bg-accent";

export const QUESTIONNAIRE_NEXT_BUTTON_CLASS =
  "justify-self-end border-0 bg-primary text-primary-foreground not-disabled:hover:opacity-90";

export const QUESTIONNAIRE_SKIP_BUTTON_CLASS =
  "justify-self-center border-0 bg-transparent text-muted-foreground not-disabled:hover:bg-accent/60 not-disabled:hover:text-foreground";

export const QUESTIONNAIRE_DONE_CLASS = "flex flex-col items-center gap-2 py-6 text-center";

export const QUESTIONNAIRE_DONE_ICON_CLASS =
  "flex size-10 items-center justify-center rounded-full bg-success/12 text-success dark:bg-success/18";

export const QUESTIONNAIRE_DONE_TITLE_CLASS = "text-[15px] font-medium text-foreground";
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
const isAnswered = (answer: string | string[] | undefined) =>
  Array.isArray(answer) ? answer.length > 0 : Boolean(answer && answer.length > 0);

const validateQuestionAnswer = (
  target: QuestionItem,
  answers: QuestionnaireAnswers,
  requiredMessage: string,
  globalRequired: boolean,
): string | null => {
  const answer = answers[target.name];
  if (!isAnswered(answer)) {
    return target.optional || !globalRequired ? null : requiredMessage;
  }
  return target.validate?.(answer, answers) ?? null;
};

interface AnswersControl {
  answers?: QuestionnaireAnswers;
  defaultAnswers?: QuestionnaireAnswers;
  onAnswersChange?: (answers: QuestionnaireAnswers) => void;
}

const useControllableAnswers = ({ answers, defaultAnswers, onAnswersChange }: AnswersControl) => {
  const [internal, setInternal] = useState<QuestionnaireAnswers>(defaultAnswers ?? {});
  const current = answers ?? internal;
  const setAnswer = (name: string, value: string | string[]) => {
    const next = { ...current, [name]: value };
    if (answers === undefined) setInternal(next);
    onAnswersChange?.(next);
  };
  return { current, setAnswer };
};

interface StepControl {
  step?: number;
  defaultStep: number;
  onStepChange?: (step: number) => void;
}

const useControllableStep = ({ step, defaultStep, onStepChange }: StepControl) => {
  const [internalStep, setInternalStep] = useState(defaultStep);
  const rawIndex = step ?? internalStep;
  const setStep = (next: number) => {
    if (step === undefined) setInternalStep(next);
    onStepChange?.(next);
  };
  return { rawIndex, setStep };
};

interface QuestionnaireFlowOptions extends AnswersControl {
  questions: QuestionItem[];
  step?: number;
  defaultStep: number;
  onStepChange?: (step: number) => void;
  required: boolean;
  disabled: boolean;
  readOnly: boolean;
  requiredMessage: string;
  onSubmit?: (answers: QuestionnaireAnswers) => void;
}

/** 推进决策：返回 null 表示可推进/提交，否则回退到出错题 */
const resolveFailure = (
  index: number,
  total: number,
  visibleQuestions: QuestionItem[],
  answers: QuestionnaireAnswers,
  requiredMessage: string,
  globalRequired: boolean,
): { position: number; message: string } | null => {
  if (index < total - 1) {
    const target = visibleQuestions[index];
    const message = target
      ? validateQuestionAnswer(target, answers, requiredMessage, globalRequired)
      : null;
    return message ? { position: index, message } : null;
  }
  for (let position = 0; position < total; position += 1) {
    const target = visibleQuestions[position];
    if (!target) continue;
    const message = validateQuestionAnswer(target, answers, requiredMessage, globalRequired);
    if (message) return { position, message };
  }
  return null;
};

function createFlowActions(args: {
  question: QuestionItem | undefined;
  index: number;
  total: number;
  visibleQuestions: QuestionItem[];
  current: QuestionnaireAnswers;
  requiredMessage: string;
  required: boolean;
  disabled: boolean;
  readOnly: boolean;
  setError: (message: string | null) => void;
  setStep: (step: number) => void;
  setSubmitted: (submitted: boolean) => void;
  onSubmit?: (answers: QuestionnaireAnswers) => void;
}) {
  const goTo = (next: number) => {
    if (args.disabled) return;
    args.setError(null);
    args.setStep(Math.max(0, Math.min(next, Math.max(0, args.total - 1))));
  };

  const advance = () => {
    if (!args.question || args.disabled) return;
    const isLast = args.index >= args.total - 1;
    if (args.readOnly) {
      if (!isLast) goTo(args.index + 1);
      return;
    }
    const failure = resolveFailure(
      args.index,
      args.total,
      args.visibleQuestions,
      args.current,
      args.requiredMessage,
      args.required,
    );
    if (failure) {
      args.setStep(failure.position);
      args.setError(failure.message);
      return;
    }
    if (!isLast) {
      goTo(args.index + 1);
      return;
    }
    args.setError(null);
    args.setSubmitted(true);
    args.onSubmit?.(args.current);
  };

  return { goTo, advance };
}

const useQuestionnaireFlow = (options: QuestionnaireFlowOptions): QuestionnaireFlow => {
  const { questions, required, disabled, readOnly, requiredMessage, onSubmit } = options;
  const { current, setAnswer: commitAnswer } = useControllableAnswers(options);
  const { rawIndex, setStep } = useControllableStep(options);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const visibleQuestions = useMemo(
    () => questions.filter((question) => (question.when ? question.when(current) : true)),
    [questions, current],
  );
  const total = visibleQuestions.length;
  const index = Math.max(0, Math.min(rawIndex, Math.max(0, total - 1)));
  const question = visibleQuestions[index];

  const setAnswer = (name: string, value: string | string[]) => {
    if (!disabled && !readOnly) commitAnswer(name, value);
  };
  const { goTo, advance } = createFlowActions({
    question,
    index,
    total,
    visibleQuestions,
    current,
    requiredMessage,
    required,
    disabled,
    readOnly,
    setError,
    setStep,
    setSubmitted,
    onSubmit,
  });

  return {
    answers: current,
    setAnswer,
    visibleQuestions,
    total,
    index,
    question,
    error,
    setError,
    submitted,
    goTo,
    advance,
  };
};

/** 问卷流程状态机的完整契约，供根组件与步骤渲染共享 */
interface QuestionnaireFlow {
  answers: QuestionnaireAnswers;
  setAnswer: (name: string, value: string | string[]) => void;
  visibleQuestions: QuestionItem[];
  total: number;
  index: number;
  question: QuestionItem | undefined;
  error: string | null;
  setError: (message: string | null) => void;
  submitted: boolean;
  goTo: (next: number) => void;
  advance: () => void;
}
/** 判断焦点是否落在文本输入类控件上（此时字母/Enter 归输入框处理） */
const isTextEntryTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  if (target.tagName === "TEXTAREA") return true;
  if (target instanceof HTMLInputElement) {
    return target.type !== "radio" && target.type !== "checkbox" && target.type !== "button";
  }
  return target.isContentEditable;
};

interface QuestionnaireKeyActions {
  /** 按序号选择/切换选项（0 基），返回是否有该选项 */
  selectOption: (index: number) => boolean;
  /** 推进或提交 */
  advance: () => void;
}

const handleQuestionnaireKeyDown = (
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
const createSelectOption = (question: QuestionItem | undefined, flow: QuestionnaireFlow) => {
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
const DEFAULT_QUESTIONNAIRE_LABELS: QuestionnaireLabels = {
  next: "下一步",
  prev: "上一步",
  skip: "跳过",
  submit: "提交",
  required: "此题为必填项",
  stepCounter: (current, total) => `第 ${current} 步，共 ${total} 步`,
  writeInPlaceholder: "其他，请填写…",
  writeInAriaLabel: "自由填写",
  doneTitle: "已完成，感谢你的反馈",
  empty: "暂无题目",
};

const QuestionnaireProgress = ({
  index,
  total,
  stepCounter,
}: {
  index: number;
  total: number;
  stepCounter: (current: number, total: number) => string;
}) => (
  <div data-slot="questionnaire-progress" className={QUESTIONNAIRE_PROGRESS_CLASS}>
    <div className={QUESTIONNAIRE_SEGMENTS_CLASS} aria-hidden="true">
      {Array.from({ length: total }, (_, segment) => (
        <span
          key={segment}
          className={cn(
            QUESTIONNAIRE_SEGMENT_BASE_CLASS,
            segment <= index
              ? QUESTIONNAIRE_SEGMENT_FILLED_CLASS
              : QUESTIONNAIRE_SEGMENT_EMPTY_CLASS,
          )}
        />
      ))}
    </div>
    <span className={QUESTIONNAIRE_COUNTER_CLASS}>{stepCounter(index + 1, total)}</span>
  </div>
);

const OptionIndicator = ({ kind, checked }: { kind: "radio" | "checkbox"; checked: boolean }) => (
  <span
    aria-hidden="true"
    className={cn(
      QUESTIONNAIRE_INDICATOR_BASE_CLASS,
      kind === "radio"
        ? QUESTIONNAIRE_INDICATOR_RADIO_CLASS
        : QUESTIONNAIRE_INDICATOR_CHECKBOX_CLASS,
    )}
  >
    {checked &&
      (kind === "radio" ? (
        <span className="size-1.5 rounded-full bg-primary-foreground" />
      ) : (
        <Check className="size-3 text-primary-foreground" strokeWidth={3} />
      ))}
  </span>
);

interface QuestionnaireOptionRowProps {
  kind: "radio" | "checkbox";
  name: string;
  value: string;
  checked: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  keyHint: string;
  label: ReactNode;
  hint?: ReactNode;
  onSelect: () => void;
}

const QuestionnaireOptionRow = (props: QuestionnaireOptionRowProps) => (
  <label
    data-slot="questionnaire-option"
    data-disabled={props.disabled ? "true" : undefined}
    className={cn(QUESTIONNAIRE_OPTION_CLASS, props.disabled && "cursor-not-allowed opacity-55")}
  >
    <input
      type={props.kind}
      name={props.name}
      value={props.value}
      checked={props.checked}
      disabled={props.disabled}
      readOnly={props.readOnly}
      aria-readonly={props.readOnly || undefined}
      onChange={() => {
        if (!props.disabled && !props.readOnly) props.onSelect();
      }}
      className={QUESTIONNAIRE_NATIVE_INPUT_CLASS}
    />
    <OptionIndicator kind={props.kind} checked={props.checked} />
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="text-[13px] leading-5 text-foreground">{props.label}</span>
      {props.hint && <span className="text-xs leading-4 text-muted-foreground">{props.hint}</span>}
    </span>
    <span aria-hidden="true" className={QUESTIONNAIRE_KEY_HINT_CLASS}>
      {props.keyHint}
    </span>
  </label>
);

const QuestionnaireError = ({ message }: { message: ReactNode }) => (
  <p data-slot="questionnaire-error" role="alert" className={QUESTIONNAIRE_ERROR_CLASS}>
    <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
    <span>{message}</span>
  </p>
);

const NavButton = ({
  className,
  children,
  ...rest
}: {
  className: string;
  children: ReactNode;
} & Omit<ComponentProps<"button">, "className" | "children" | "type">) => (
  <button type="button" className={cn(QUESTIONNAIRE_BUTTON_BASE_CLASS, className)} {...rest}>
    {children}
  </button>
);

const QuestionnaireNav = ({
  isFirst,
  optional,
  isLast,
  disabled,
  readOnly,
  labels,
  onPrev,
  onNext,
  onSkip,
}: {
  isFirst: boolean;
  optional: boolean;
  isLast: boolean;
  disabled: boolean;
  readOnly: boolean;
  labels: QuestionnaireLabels;
  onPrev: () => void;
  onNext: () => void;
  onSkip: () => void;
}) => (
  <div data-slot="questionnaire-nav" className="grid grid-cols-3 items-center gap-2 pt-1">
    <NavButton
      className={QUESTIONNAIRE_PREV_BUTTON_CLASS}
      disabled={disabled || isFirst}
      onClick={onPrev}
    >
      {labels.prev}
    </NavButton>
    {optional ? (
      <NavButton
        className={QUESTIONNAIRE_SKIP_BUTTON_CLASS}
        disabled={disabled || (readOnly && isLast)}
        onClick={onSkip}
      >
        {labels.skip}
      </NavButton>
    ) : (
      <span />
    )}
    <NavButton
      className={QUESTIONNAIRE_NEXT_BUTTON_CLASS}
      disabled={disabled || (readOnly && isLast)}
      onClick={onNext}
    >
      {isLast ? labels.submit : labels.next}
    </NavButton>
  </div>
);

const QuestionnaireDone = ({ title }: { title: string }) => (
  <div data-slot="questionnaire-done" className={QUESTIONNAIRE_DONE_CLASS}>
    <span aria-hidden="true" className={QUESTIONNAIRE_DONE_ICON_CLASS}>
      <Check className="size-5" strokeWidth={2.5} />
    </span>
    <p className={QUESTIONNAIRE_DONE_TITLE_CLASS}>{title}</p>
  </div>
);

const QuestionnaireEmpty = ({ message }: { message: string }) => (
  <div data-slot="questionnaire-empty" className={QUESTIONNAIRE_DONE_CLASS}>
    <p className="text-[13px] text-muted-foreground">{message}</p>
  </div>
);
type Answer = string | string[] | undefined;

const useAnswerWriter = (flow: QuestionnaireFlow, question: QuestionItem) => {
  const write = (value: string | string[]) => {
    flow.setError(null);
    flow.setAnswer(question.name, value);
  };
  return write;
};

const toggleValue = (list: string[], value: string) =>
  list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value];

const WriteInRow = ({
  answer,
  optionValues,
  disabled,
  readOnly,
  invalid,
  labels,
  onChange,
}: {
  answer: Answer;
  optionValues: string[];
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
  labels: QuestionnaireLabels;
  onChange: (value: string) => void;
}) => (
  <input
    data-slot="questionnaire-write-in"
    type="text"
    value={typeof answer === "string" && !optionValues.includes(answer) ? answer : ""}
    placeholder={labels.writeInPlaceholder}
    aria-label={labels.writeInAriaLabel}
    aria-invalid={invalid || undefined}
    disabled={disabled}
    readOnly={readOnly}
    onChange={(event) => onChange(event.target.value)}
    className={QUESTIONNAIRE_WRITE_IN_CLASS}
  />
);

interface ChoiceListProps {
  question: QuestionItem;
  answer: Answer;
  isMulti: boolean;
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
  labels: QuestionnaireLabels;
  write: (value: string | string[]) => void;
}

const ChoiceList = (props: ChoiceListProps) => {
  const options: QuestionOption[] = props.question.options ?? [];
  const list = Array.isArray(props.answer) ? props.answer : [];
  return (
    <div data-slot="questionnaire-options" className={QUESTIONNAIRE_OPTIONS_CLASS}>
      {options.map((option, optionIndex) => (
        <QuestionnaireOptionRow
          key={option.value}
          kind={props.isMulti ? "checkbox" : "radio"}
          name={props.question.name}
          value={option.value}
          checked={props.isMulti ? list.includes(option.value) : props.answer === option.value}
          disabled={props.disabled}
          readOnly={props.readOnly}
          keyHint={String.fromCharCode(65 + optionIndex)}
          label={option.label}
          hint={option.hint}
          onSelect={() =>
            props.isMulti ? props.write(toggleValue(list, option.value)) : props.write(option.value)
          }
        />
      ))}
      {props.question.writeIn && (
        <WriteInRow
          answer={props.answer}
          optionValues={options.map((option) => option.value)}
          disabled={props.disabled}
          readOnly={props.readOnly}
          invalid={props.invalid}
          labels={props.labels}
          onChange={props.write}
        />
      )}
    </div>
  );
};

interface QuestionnaireStepBodyProps {
  question: QuestionItem;
  flow: QuestionnaireFlow;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  invalid: boolean;
  labels: QuestionnaireLabels;
}

const QuestionnaireStepBody = (props: QuestionnaireStepBodyProps) => {
  const { question, flow, disabled, readOnly, required, invalid, labels } = props;
  const answer = flow.answers[question.name];
  const write = useAnswerWriter(flow, question);
  const isRequired = required && !question.optional;
  return (
    <>
      <legend className={QUESTIONNAIRE_TITLE_CLASS}>{question.title}</legend>
      {question.description && (
        <p className={QUESTIONNAIRE_DESCRIPTION_CLASS}>{question.description}</p>
      )}
      {question.type === "text" ? (
        <input
          data-slot="questionnaire-text-input"
          type="text"
          value={typeof answer === "string" ? answer : ""}
          aria-label={typeof question.title === "string" ? question.title : question.name}
          aria-required={isRequired || undefined}
          aria-invalid={invalid || undefined}
          required={isRequired}
          disabled={disabled}
          readOnly={readOnly}
          onChange={(event) => write(event.target.value)}
          className={QUESTIONNAIRE_TEXT_INPUT_CLASS}
        />
      ) : (
        <ChoiceList
          question={question}
          answer={answer}
          isMulti={question.type === "multi"}
          disabled={disabled}
          readOnly={readOnly}
          invalid={invalid}
          labels={labels}
          write={write}
        />
      )}
    </>
  );
};
/* oxlint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-static-element-interactions --
   字母快捷键与 Enter 推进必须委托在根容器上，原生选项输入仍承担全部语义 */
/**
 * Questionnaire：数据驱动的一屏一题问卷。零底座，原生 label+radio/checkbox 语义；
 * 支持条件分支、write-in 自由填写、跨题校验回退与受控/非受控答案。
 */

function extractRootProps(props: QuestionnaireProps) {
  const {
    questions: _questions,
    answers: _answers,
    defaultAnswers: _defaultAnswers,
    onAnswersChange: _onAnswersChange,
    step: _step,
    defaultStep: _defaultStep,
    onStepChange: _onStepChange,
    onSubmit: _onSubmit,
    disabled: _disabled,
    readOnly: _readOnly,
    required: _required,
    error: _error,
    initialStep: _initialStep,
    labels: _labels,
    nextLabel: _nextLabel,
    prevLabel: _prevLabel,
    skipLabel: _skipLabel,
    submitLabel: _submitLabel,
    requiredMessage: _requiredMessage,
    children: _children,
    className: _className,
    onKeyDown: _onKeyDown,
    ...rest
  } = props;
  return rest;
}

function resolveLabels(
  labels: QuestionnaireProps["labels"],
  legacy: Pick<
    QuestionnaireProps,
    "nextLabel" | "prevLabel" | "skipLabel" | "submitLabel" | "requiredMessage"
  >,
): QuestionnaireLabels {
  return {
    ...DEFAULT_QUESTIONNAIRE_LABELS,
    ...(legacy.nextLabel !== undefined ? { next: legacy.nextLabel } : {}),
    ...(legacy.prevLabel !== undefined ? { prev: legacy.prevLabel } : {}),
    ...(legacy.skipLabel !== undefined ? { skip: legacy.skipLabel } : {}),
    ...(legacy.submitLabel !== undefined ? { submit: legacy.submitLabel } : {}),
    ...(legacy.requiredMessage !== undefined ? { required: legacy.requiredMessage } : {}),
    ...labels,
  };
}

interface ActiveStepProps {
  flow: QuestionnaireFlow;
  labels: QuestionnaireLabels;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  activeError: ReactNode;
}

const QuestionnaireActiveStep = ({
  flow,
  labels,
  disabled,
  readOnly,
  required,
  activeError,
}: ActiveStepProps) => {
  const { question, total, index } = flow;
  if (!question) return <QuestionnaireEmpty message={labels.empty} />;
  const hasError = activeError !== null && activeError !== undefined && activeError !== false;
  return (
    <>
      <QuestionnaireProgress index={index} total={total} stepCounter={labels.stepCounter} />
      <fieldset
        key={question.name}
        data-slot="questionnaire-fieldset"
        aria-invalid={hasError || undefined}
        className={QUESTIONNAIRE_FIELDSET_CLASS}
      >
        <QuestionnaireStepBody
          question={question}
          flow={flow}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          invalid={hasError}
          labels={labels}
        />
        {hasError && <QuestionnaireError message={activeError} />}
      </fieldset>
      <QuestionnaireNav
        isFirst={index === 0}
        optional={Boolean(question.optional)}
        isLast={index === total - 1}
        disabled={disabled}
        readOnly={readOnly}
        labels={labels}
        onPrev={() => flow.goTo(index - 1)}
        onNext={flow.advance}
        onSkip={() => (index === total - 1 ? flow.advance() : flow.goTo(index + 1))}
      />
    </>
  );
};

const renderCompletion = (
  flow: QuestionnaireFlow,
  children: QuestionnaireProps["children"],
  doneTitle: string,
) => {
  if (typeof children === "function") return children(flow.answers);
  return children ?? <QuestionnaireDone title={doneTitle} />;
};

const hasVisibleError = (error: ReactNode): boolean =>
  error !== null && error !== undefined && error !== false;

function useQuestionnaireResolved(props: QuestionnaireProps) {
  const {
    labels: customLabels,
    nextLabel,
    prevLabel,
    skipLabel,
    submitLabel,
    requiredMessage,
  } = props;
  const labels = useMemo(
    () =>
      resolveLabels(customLabels, {
        nextLabel,
        prevLabel,
        skipLabel,
        submitLabel,
        requiredMessage,
      }),
    [customLabels, nextLabel, prevLabel, skipLabel, submitLabel, requiredMessage],
  );
  const disabled = Boolean(props.disabled);
  const readOnly = Boolean(props.readOnly);
  const required = props.required ?? true;
  const flow = useQuestionnaireFlow({
    questions: props.questions,
    answers: props.answers,
    defaultAnswers: props.defaultAnswers,
    onAnswersChange: props.onAnswersChange,
    step: props.step,
    defaultStep: props.defaultStep ?? props.initialStep ?? 0,
    onStepChange: props.onStepChange,
    required,
    disabled,
    readOnly,
    requiredMessage: labels.required,
    onSubmit: props.onSubmit,
  });
  return { disabled, readOnly, required, labels, flow };
}

export const Questionnaire = (props: QuestionnaireProps) => {
  const { disabled, readOnly, required, labels, flow } = useQuestionnaireResolved(props);
  const activeError = props.error ?? flow.error;
  const invalid = hasVisibleError(activeError);

  return (
    <div
      data-slot="questionnaire"
      data-disabled={disabled ? "true" : undefined}
      data-readonly={readOnly ? "true" : undefined}
      data-invalid={invalid ? "true" : undefined}
      className={cn(QUESTIONNAIRE_ROOT_CLASS, props.className)}
      onKeyDown={(event) => {
        if (!disabled) {
          handleQuestionnaireKeyDown(event, {
            selectOption: readOnly ? () => false : createSelectOption(flow.question, flow),
            advance: flow.advance,
          });
        }
        props.onKeyDown?.(event);
      }}
      {...extractRootProps(props)}
    >
      {flow.submitted ? (
        renderCompletion(flow, props.children, labels.doneTitle)
      ) : (
        <QuestionnaireActiveStep
          flow={flow}
          labels={labels}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          activeError={activeError}
        />
      )}
    </div>
  );
};
