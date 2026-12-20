"use client";

/* oxlint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-static-element-interactions --
   字母快捷键与 Enter 推进必须委托在根容器上，原生选项输入仍承担全部语义 */
/**
 * Questionnaire：数据驱动的一屏一题问卷。零底座，原生 label+radio/checkbox 语义；
 * 支持条件分支、write-in 自由填写、跨题校验回退与受控/非受控答案。
 */
import { cn } from "@matt-ui/utils";
import { useMemo, type ReactNode } from "react";
import { useQuestionnaireFlow, type QuestionnaireFlow } from "./questionnaire-flow.js";
import { createSelectOption, handleQuestionnaireKeyDown } from "./questionnaire-keyboard.js";
import {
  DEFAULT_QUESTIONNAIRE_LABELS,
  QuestionnaireDone,
  QuestionnaireEmpty,
  QuestionnaireError,
  QuestionnaireNav,
  QuestionnaireProgress,
} from "./questionnaire-parts.js";
import { QuestionnaireStepBody } from "./questionnaire-step.js";
import type { QuestionnaireLabels, QuestionnaireProps } from "./questionnaire.types.js";
import {
  QUESTIONNAIRE_FIELDSET_CLASS,
  QUESTIONNAIRE_ROOT_CLASS,
} from "./questionnaire.variants.js";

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
