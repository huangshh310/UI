/**
 * Questionnaire 的步骤主体：当前题的题干、选项行、write-in 与文本输入。
 */
import { QuestionnaireOptionRow } from "./questionnaire-parts.js";
import type { QuestionnaireFlow } from "./questionnaire-flow.js";
import type { QuestionItem, QuestionOption } from "./questionnaire.types.js";
import {
  QUESTIONNAIRE_DESCRIPTION_CLASS,
  QUESTIONNAIRE_OPTIONS_CLASS,
  QUESTIONNAIRE_TEXT_INPUT_CLASS,
  QUESTIONNAIRE_TITLE_CLASS,
  QUESTIONNAIRE_WRITE_IN_CLASS,
} from "./questionnaire.variants.js";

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

export const QuestionnaireStepBody = ({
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
