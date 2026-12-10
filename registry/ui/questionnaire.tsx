// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Check, CircleAlert } from "lucide-react";
import { type ComponentProps, type KeyboardEvent, type ReactNode, useMemo, useState } from "react";

export const QUESTIONNAIRE_ROOT_CLASS =
  "flex w-full flex-col gap-4 rounded-2xl border border-solid border-border/80 bg-card p-5 font-sans text-foreground shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-white/12";

export const QUESTIONNAIRE_PROGRESS_CLASS = "flex items-center gap-3";

export const QUESTIONNAIRE_SEGMENTS_CLASS = "flex flex-1 gap-1";

export const QUESTIONNAIRE_SEGMENT_BASE_CLASS =
  "h-1 flex-1 rounded-full transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none";

export const QUESTIONNAIRE_SEGMENT_FILLED_CLASS = "bg-signal";

export const QUESTIONNAIRE_SEGMENT_EMPTY_CLASS = "bg-foreground/10 dark:bg-foreground/15";

export const QUESTIONNAIRE_COUNTER_CLASS =
  "shrink-0 text-xs whitespace-nowrap text-muted-foreground tabular-nums";

export const QUESTIONNAIRE_FIELDSET_CLASS = "m-0 flex min-w-0 flex-col gap-3 border-0 p-0";

export const QUESTIONNAIRE_TITLE_CLASS = "text-[15px] leading-6 font-medium text-foreground";

export const QUESTIONNAIRE_DESCRIPTION_CLASS = "text-[13px] leading-5 text-muted-foreground";

export const QUESTIONNAIRE_OPTIONS_CLASS = "flex flex-col gap-1.5";

/** 选项行：行级点击，字母键位徽标在输入指示器之后 */
export const QUESTIONNAIRE_OPTION_CLASS =
  "group flex cursor-pointer items-start gap-2.5 rounded-xl border border-solid border-border/80 px-3 py-2.5 transition-colors duration-(--ui-duration-fast) hover:border-border hover:bg-accent/50 has-checked:border-signal/60 has-checked:bg-signal/8 has-focus-visible:ring-2 has-focus-visible:ring-ring motion-reduce:transition-none dark:border-white/12 dark:has-checked:bg-signal/14";

export const QUESTIONNAIRE_NATIVE_INPUT_CLASS = "peer sr-only";

export const QUESTIONNAIRE_INDICATOR_BASE_CLASS =
  "mt-0.5 flex size-4 shrink-0 items-center justify-center border border-solid border-input bg-background transition-colors duration-(--ui-duration-fast) peer-checked:border-signal peer-checked:bg-signal motion-reduce:transition-none";

export const QUESTIONNAIRE_INDICATOR_RADIO_CLASS = "rounded-full";

export const QUESTIONNAIRE_INDICATOR_CHECKBOX_CLASS = "rounded-[5px]";

export const QUESTIONNAIRE_INDICATOR_DOT_CLASS =
  "size-1.5 rounded-full bg-signal-foreground opacity-0 transition-opacity duration-(--ui-duration-fast) peer-checked:opacity-100 motion-reduce:transition-none";

export const QUESTIONNAIRE_KEY_HINT_CLASS =
  "mt-px flex size-5 shrink-0 items-center justify-center rounded-md border border-solid border-border/80 font-mono text-[10px] leading-none text-muted-foreground group-has-checked:border-signal/50 group-has-checked:text-signal";

export const QUESTIONNAIRE_WRITE_IN_CLASS =
  "h-9 w-full appearance-none rounded-xl border border-solid border-input bg-background px-3 font-sans text-[13px] text-foreground outline-none transition-colors duration-(--ui-duration-fast) placeholder:text-muted-foreground/70 focus-visible:border-signal/60 focus-visible:ring-2 focus-visible:ring-ring/40 motion-reduce:transition-none";

export const QUESTIONNAIRE_TEXT_INPUT_CLASS = QUESTIONNAIRE_WRITE_IN_CLASS;

export const QUESTIONNAIRE_ERROR_CLASS =
  "flex items-center gap-1.5 text-[13px] leading-5 text-destructive";

export const QUESTIONNAIRE_NAV_CLASS = "grid grid-cols-3 items-center gap-2 pt-1";

export const QUESTIONNAIRE_BUTTON_BASE_CLASS =
  "h-8 appearance-none rounded-lg px-3 font-sans text-[13px] font-medium outline-none transition-all duration-(--ui-duration-fast) not-disabled:cursor-pointer focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none";

export const QUESTIONNAIRE_PREV_BUTTON_CLASS =
  "justify-self-start border border-solid border-input bg-card text-foreground not-disabled:hover:bg-accent";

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
const isAnswered = (answer: string | string[] | undefined) =>
  Array.isArray(answer) ? answer.length > 0 : Boolean(answer && answer.length > 0);

const validateQuestionAnswer = (
  target: QuestionItem,
  answers: QuestionnaireAnswers,
  requiredMessage: string,
): string | null => {
  const answer = answers[target.name];
  if (!isAnswered(answer)) return target.optional ? null : requiredMessage;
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

interface QuestionnaireFlowOptions extends AnswersControl {
  questions: QuestionItem[];
  initialStep: number;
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
): { position: number; message: string } | null => {
  if (index < total - 1) {
    const target = visibleQuestions[index];
    const message = target ? validateQuestionAnswer(target, answers, requiredMessage) : null;
    return message ? { position: index, message } : null;
  }
  for (let position = 0; position < total; position += 1) {
    const target = visibleQuestions[position];
    if (!target) continue;
    const message = validateQuestionAnswer(target, answers, requiredMessage);
    if (message) return { position, message };
  }
  return null;
};

const useQuestionnaireFlow = (options: QuestionnaireFlowOptions): QuestionnaireFlow => {
  const { questions, initialStep, requiredMessage, onSubmit } = options;
  const { current, setAnswer } = useControllableAnswers(options);
  const [rawIndex, setRawIndex] = useState(initialStep);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const visibleQuestions = useMemo(
    () => questions.filter((question) => (question.when ? question.when(current) : true)),
    [questions, current],
  );
  const total = visibleQuestions.length;
  const index = Math.min(rawIndex, Math.max(0, total - 1));
  const question = visibleQuestions[index];

  const goTo = (next: number) => {
    setError(null);
    setRawIndex(Math.max(0, Math.min(next, total - 1)));
  };

  const advance = () => {
    if (!question) return;
    const failure = resolveFailure(index, total, visibleQuestions, current, requiredMessage);
    if (failure) {
      setRawIndex(failure.position);
      setError(failure.message);
      return;
    }
    if (index < total - 1) {
      goTo(index + 1);
      return;
    }
    setError(null);
    setSubmitted(true);
    onSubmit?.(current);
  };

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
const QuestionnaireProgress = ({ index, total }: { index: number; total: number }) => (
  <div className={QUESTIONNAIRE_PROGRESS_CLASS}>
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
    <span className={QUESTIONNAIRE_COUNTER_CLASS}>
      第 {index + 1} 步，共 {total} 步
    </span>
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
        <span className="size-1.5 rounded-full bg-signal-foreground" />
      ) : (
        <Check className="size-3 text-signal-foreground" strokeWidth={3} />
      ))}
  </span>
);

const QuestionnaireOptionRow = ({
  kind,
  name,
  value,
  checked,
  keyHint,
  label,
  hint,
  onSelect,
}: {
  kind: "radio" | "checkbox";
  name: string;
  value: string;
  checked: boolean;
  keyHint: string;
  label: ReactNode;
  hint?: ReactNode;
  onSelect: () => void;
}) => (
  <label data-slot="questionnaire-option" className={QUESTIONNAIRE_OPTION_CLASS}>
    <input
      type={kind}
      name={name}
      value={value}
      checked={checked}
      onChange={onSelect}
      className={QUESTIONNAIRE_NATIVE_INPUT_CLASS}
    />
    <OptionIndicator kind={kind} checked={checked} />
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="text-[13px] leading-5 text-foreground">{label}</span>
      {hint && <span className="text-xs leading-4 text-muted-foreground">{hint}</span>}
    </span>
    <span aria-hidden="true" className={QUESTIONNAIRE_KEY_HINT_CLASS}>
      {keyHint}
    </span>
  </label>
);

const QuestionnaireError = ({ message }: { message: string }) => (
  <p role="alert" className={QUESTIONNAIRE_ERROR_CLASS}>
    <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
    {message}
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
  prevLabel,
  nextLabel,
  skipLabel,
  submitLabel,
  onPrev,
  onNext,
  onSkip,
}: {
  isFirst: boolean;
  optional: boolean;
  isLast: boolean;
  prevLabel: string;
  nextLabel: string;
  skipLabel: string;
  submitLabel: string;
  onPrev: () => void;
  onNext: () => void;
  onSkip: () => void;
}) => (
  <div data-slot="questionnaire-nav" className="grid grid-cols-3 items-center gap-2 pt-1">
    <NavButton className={QUESTIONNAIRE_PREV_BUTTON_CLASS} disabled={isFirst} onClick={onPrev}>
      {prevLabel}
    </NavButton>
    {optional ? (
      <NavButton className={QUESTIONNAIRE_SKIP_BUTTON_CLASS} onClick={onSkip}>
        {skipLabel}
      </NavButton>
    ) : (
      <span />
    )}
    <NavButton className={QUESTIONNAIRE_NEXT_BUTTON_CLASS} onClick={onNext}>
      {isLast ? submitLabel : nextLabel}
    </NavButton>
  </div>
);

const QuestionnaireDone = () => (
  <div data-slot="questionnaire-done" className={QUESTIONNAIRE_DONE_CLASS}>
    <span aria-hidden="true" className={QUESTIONNAIRE_DONE_ICON_CLASS}>
      <Check className="size-5" strokeWidth={2.5} />
    </span>
    <p className={QUESTIONNAIRE_DONE_TITLE_CLASS}>已完成，感谢你的反馈</p>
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
  onChange,
}: {
  answer: Answer;
  optionValues: string[];
  onChange: (value: string) => void;
}) => (
  <input
    type="text"
    value={typeof answer === "string" && !optionValues.includes(answer) ? answer : ""}
    placeholder="其他，请填写…"
    aria-label="自由填写"
    onChange={(event) => onChange(event.target.value)}
    className={QUESTIONNAIRE_WRITE_IN_CLASS}
  />
);

const ChoiceList = ({
  question,
  answer,
  isMulti,
  write,
}: {
  question: QuestionItem;
  answer: Answer;
  isMulti: boolean;
  write: (value: string | string[]) => void;
}) => {
  const options: QuestionOption[] = question.options ?? [];
  const list = Array.isArray(answer) ? answer : [];
  return (
    <div className={QUESTIONNAIRE_OPTIONS_CLASS}>
      {options.map((option, optionIndex) => (
        <QuestionnaireOptionRow
          key={option.value}
          kind={isMulti ? "checkbox" : "radio"}
          name={question.name}
          value={option.value}
          checked={isMulti ? list.includes(option.value) : answer === option.value}
          keyHint={String.fromCharCode(65 + optionIndex)}
          label={option.label}
          hint={option.hint}
          onSelect={() => (isMulti ? write(toggleValue(list, option.value)) : write(option.value))}
        />
      ))}
      {question.writeIn && (
        <WriteInRow
          answer={answer}
          optionValues={options.map((option) => option.value)}
          onChange={write}
        />
      )}
    </div>
  );
};

const QuestionnaireStepBody = ({
  question,
  flow,
}: {
  question: QuestionItem;
  flow: QuestionnaireFlow;
}) => {
  const answer = flow.answers[question.name];
  const write = useAnswerWriter(flow, question);
  return (
    <>
      <legend className={QUESTIONNAIRE_TITLE_CLASS}>{question.title}</legend>
      {question.description && (
        <p className={QUESTIONNAIRE_DESCRIPTION_CLASS}>{question.description}</p>
      )}
      {question.type === "text" ? (
        <input
          type="text"
          value={typeof answer === "string" ? answer : ""}
          aria-label={typeof question.title === "string" ? question.title : question.name}
          onChange={(event) => write(event.target.value)}
          className={QUESTIONNAIRE_TEXT_INPUT_CLASS}
        />
      ) : (
        <ChoiceList
          question={question}
          answer={answer}
          isMulti={question.type === "multi"}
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

interface Labels {
  nextLabel: string;
  prevLabel: string;
  skipLabel: string;
  submitLabel: string;
}

const QuestionnaireActiveStep = ({ flow, labels }: { flow: QuestionnaireFlow; labels: Labels }) => {
  const { question, total, index } = flow;
  if (!question) return null;
  return (
    <>
      <QuestionnaireProgress index={index} total={total} />
      <fieldset key={question.name} className={QUESTIONNAIRE_FIELDSET_CLASS}>
        <QuestionnaireStepBody question={question} flow={flow} />
        {flow.error && <QuestionnaireError message={flow.error} />}
      </fieldset>
      <QuestionnaireNav
        isFirst={index === 0}
        optional={Boolean(question.optional)}
        isLast={index === total - 1}
        prevLabel={labels.prevLabel}
        nextLabel={labels.nextLabel}
        skipLabel={labels.skipLabel}
        submitLabel={labels.submitLabel}
        onPrev={() => flow.goTo(index - 1)}
        onNext={flow.advance}
        onSkip={() => (index === total - 1 ? flow.advance() : flow.goTo(index + 1))}
      />
    </>
  );
};

const renderCompletion = (flow: QuestionnaireFlow, children: QuestionnaireProps["children"]) => {
  if (typeof children === "function") return children(flow.answers);
  return children ?? <QuestionnaireDone />;
};

export const Questionnaire = (props: QuestionnaireProps) => {
  const {
    questions,
    onSubmit,
    initialStep = 0,
    nextLabel = "下一步",
    prevLabel = "上一步",
    skipLabel = "跳过",
    submitLabel = "提交",
    requiredMessage = "此题为必填项",
    children,
    className,
    onKeyDown,
    ...rest
  } = props;
  const flow = useQuestionnaireFlow({
    questions,
    answers: props.answers,
    defaultAnswers: props.defaultAnswers,
    onAnswersChange: props.onAnswersChange,
    initialStep,
    requiredMessage,
    onSubmit,
  });

  return (
    <div
      data-slot="questionnaire"
      className={cn(QUESTIONNAIRE_ROOT_CLASS, className)}
      onKeyDown={(event) => {
        handleQuestionnaireKeyDown(event, {
          selectOption: createSelectOption(flow.question, flow),
          advance: flow.advance,
        });
        onKeyDown?.(event);
      }}
      {...rest}
    >
      {flow.submitted ? (
        renderCompletion(flow, children)
      ) : (
        <QuestionnaireActiveStep
          flow={flow}
          labels={{ nextLabel, prevLabel, skipLabel, submitLabel }}
        />
      )}
    </div>
  );
};
