"use client";

/**
 * 示例：跨题校验——告警阈值上下限联动，提交时校验失败自动回退到出错题。
 */
import { Questionnaire } from "@matt-ui/ui";
import { VALIDATION_QUESTIONS } from "./data";

export default function QuestionnaireValidationDemo() {
  return (
    <div className="w-full max-w-lg">
      <p className="mb-3 text-xs text-muted-foreground">
        试试把紧急阈值填得小于等于普通阈值：提交时会自动回退到出错题并提示原因。
      </p>
      <Questionnaire
        questions={VALIDATION_QUESTIONS}
        onSubmit={(answers) => console.info("告警策略", answers)}
      />
    </div>
  );
}
