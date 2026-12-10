"use client";

/**
 * 示例：跨题校验——告警阈值上下限联动，提交时校验失败自动回退到出错题。
 */
import { Questionnaire, type QuestionItem } from "@matt-ui/ui";

const parseNumber = (value: string | string[] | undefined) => {
  if (typeof value !== "string") return Number.NaN;
  return Number(value);
};

const QUESTIONS: QuestionItem[] = [
  {
    name: "warnAt",
    title: "错误率达到多少开始告警？（%）",
    type: "text",
    validate: (answer) => (Number.isNaN(parseNumber(answer)) ? "请输入数字百分比" : null),
  },
  {
    name: "criticalAt",
    title: "错误率达到多少升级为紧急告警？（%）",
    description: "紧急阈值必须高于普通告警阈值，提交时统一校验。",
    type: "text",
    validate: (answer, answers) => {
      if (Number.isNaN(parseNumber(answer))) return "请输入数字百分比";
      return parseNumber(answer) <= parseNumber(answers.warnAt)
        ? "紧急阈值必须高于普通告警阈值"
        : null;
    },
  },
  {
    name: "channel",
    title: "紧急告警通过哪个通道触达？",
    type: "single",
    options: [
      { value: "phone", label: "电话直呼", hint: "适合夜间值班场景" },
      { value: "im", label: "IM 群机器人", hint: "延迟低但可能被淹没" },
      { value: "email", label: "邮件", hint: "仅作兜底留档" },
    ],
  },
];

export default function QuestionnaireValidationDemo() {
  return (
    <div className="w-full max-w-lg">
      <p className="mb-3 text-xs text-muted-foreground">
        试试把紧急阈值填得小于等于普通阈值：提交时会自动回退到出错题并提示原因。
      </p>
      <Questionnaire
        questions={QUESTIONS}
        onSubmit={(answers) => console.info("告警策略", answers)}
      />
    </div>
  );
}
