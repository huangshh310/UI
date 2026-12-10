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

export interface QuestionnaireFlowOptions extends AnswersControl {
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

export const useQuestionnaireFlow = (options: QuestionnaireFlowOptions): QuestionnaireFlow => {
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
