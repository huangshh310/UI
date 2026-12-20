/**
 * Questionnaire 的流程状态机：可见题目推导、校验、推进/提交决策。
 * 全部纯逻辑，不触碰渲染。
 */
import { useMemo, useState } from "react";
import type { QuestionItem, QuestionnaireAnswers } from "./questionnaire.types.js";

export const isAnswered = (answer: string | string[] | undefined) =>
  Array.isArray(answer) ? answer.length > 0 : Boolean(answer && answer.length > 0);

export const validateQuestionAnswer = (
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

export interface QuestionnaireFlowOptions extends AnswersControl {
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

export const useQuestionnaireFlow = (options: QuestionnaireFlowOptions): QuestionnaireFlow => {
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
export interface QuestionnaireFlow {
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
