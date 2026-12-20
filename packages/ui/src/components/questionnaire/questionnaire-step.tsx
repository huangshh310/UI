/**
 * Questionnaire 的步骤主体：当前题的题干、选项行、write-in 与文本输入。
 */
import type { QuestionnaireFlow } from "./questionnaire-flow.js";
import { QuestionnaireOptionRow } from "./questionnaire-parts.js";
import type { QuestionItem, QuestionnaireLabels, QuestionOption } from "./questionnaire.types.js";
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

export interface QuestionnaireStepBodyProps {
  question: QuestionItem;
  flow: QuestionnaireFlow;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  invalid: boolean;
  labels: QuestionnaireLabels;
}

export const QuestionnaireStepBody = (props: QuestionnaireStepBodyProps) => {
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
