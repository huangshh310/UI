/**
 * Questionnaire 的静态部件：分段进度条、选项行、底部导航与完成态。
 */
import { cn } from "@matt-ui/utils";
import { Check, CircleAlert } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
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

export const QuestionnaireProgress = ({ index, total }: { index: number; total: number }) => (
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

export const QuestionnaireOptionRow = ({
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

export const QuestionnaireError = ({ message }: { message: string }) => (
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

export const QuestionnaireNav = ({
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

export const QuestionnaireDone = () => (
  <div data-slot="questionnaire-done" className={QUESTIONNAIRE_DONE_CLASS}>
    <span aria-hidden="true" className={QUESTIONNAIRE_DONE_ICON_CLASS}>
      <Check className="size-5" strokeWidth={2.5} />
    </span>
    <p className={QUESTIONNAIRE_DONE_TITLE_CLASS}>已完成，感谢你的反馈</p>
  </div>
);
