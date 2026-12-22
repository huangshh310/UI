/**
 * Questionnaire 的静态部件：分段进度条、选项行、底部导航、空态与完成态。
 */
import { cn } from "@matt-ui/utils";
import { Check, CircleAlert } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import type { QuestionnaireLabels } from "./questionnaire.types.js";
import {
  QUESTIONNAIRE_BUTTON_BASE_CLASS,
  QUESTIONNAIRE_COUNTER_CLASS,
  QUESTIONNAIRE_DONE_CLASS,
  QUESTIONNAIRE_DONE_ICON_CLASS,
  QUESTIONNAIRE_DONE_TITLE_CLASS,
  QUESTIONNAIRE_ERROR_CLASS,
  QUESTIONNAIRE_INDICATOR_BASE_CLASS,
  QUESTIONNAIRE_INDICATOR_CHECKBOX_CLASS,
  QUESTIONNAIRE_INDICATOR_RADIO_CLASS,
  QUESTIONNAIRE_KEY_HINT_CLASS,
  QUESTIONNAIRE_NATIVE_INPUT_CLASS,
  QUESTIONNAIRE_NEXT_BUTTON_CLASS,
  QUESTIONNAIRE_OPTION_CLASS,
  QUESTIONNAIRE_PREV_BUTTON_CLASS,
  QUESTIONNAIRE_PROGRESS_CLASS,
  QUESTIONNAIRE_SEGMENT_BASE_CLASS,
  QUESTIONNAIRE_SEGMENT_EMPTY_CLASS,
  QUESTIONNAIRE_SEGMENT_FILLED_CLASS,
  QUESTIONNAIRE_SEGMENTS_CLASS,
  QUESTIONNAIRE_SKIP_BUTTON_CLASS,
} from "./questionnaire.variants.js";

export const DEFAULT_QUESTIONNAIRE_LABELS: QuestionnaireLabels = {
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

export const QuestionnaireProgress = ({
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

export interface QuestionnaireOptionRowProps {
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

export const QuestionnaireOptionRow = (props: QuestionnaireOptionRowProps) => (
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

export const QuestionnaireError = ({ message }: { message: ReactNode }) => (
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

export const QuestionnaireNav = ({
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

export const QuestionnaireDone = ({ title }: { title: string }) => (
  <div data-slot="questionnaire-done" className={QUESTIONNAIRE_DONE_CLASS}>
    <span aria-hidden="true" className={QUESTIONNAIRE_DONE_ICON_CLASS}>
      <Check className="size-5" strokeWidth={2.5} />
    </span>
    <p className={QUESTIONNAIRE_DONE_TITLE_CLASS}>{title}</p>
  </div>
);

export const QuestionnaireEmpty = ({ message }: { message: string }) => (
  <div data-slot="questionnaire-empty" className={QUESTIONNAIRE_DONE_CLASS}>
    <p className="text-[13px] text-muted-foreground">{message}</p>
  </div>
);
