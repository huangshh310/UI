"use client";

/* oxlint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-static-element-interactions --
   字母快捷键与 Enter 推进必须委托在根容器上，原生选项输入仍承担全部语义 */
/**
 * Questionnaire：数据驱动的一屏一题问卷。零底座，原生 label+radio/checkbox 语义；
 * 支持条件分支、write-in 自由填写、跨题校验回退与受控/非受控答案。
 */
import { cn } from "@matt-ui/utils";
import { useQuestionnaireFlow, type QuestionnaireFlow } from "./questionnaire-flow.js";
import { createSelectOption, handleQuestionnaireKeyDown } from "./questionnaire-keyboard.js";
import {
  QuestionnaireDone,
  QuestionnaireError,
  QuestionnaireNav,
  QuestionnaireProgress,
} from "./questionnaire-parts.js";
import { QuestionnaireStepBody } from "./questionnaire-step.js";
import type { QuestionnaireProps } from "./questionnaire.types.js";
import {
  QUESTIONNAIRE_FIELDSET_CLASS,
  QUESTIONNAIRE_ROOT_CLASS,
} from "./questionnaire.variants.js";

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
