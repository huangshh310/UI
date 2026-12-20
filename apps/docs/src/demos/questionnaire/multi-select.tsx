"use client";

/**
 * 示例：多选题型——勾选能力清单，实时计数徽标反馈已选数量。
 */
import { Questionnaire, type QuestionnaireAnswers } from "@matt-ui/ui";
import { useState } from "react";
import { MULTI_SELECT_QUESTIONS } from "./data";

export default function QuestionnaireMultiSelectDemo() {
  const [answers, setAnswers] = useState<QuestionnaireAnswers>({});
  const capabilities = answers.capabilities;
  const count = Array.isArray(capabilities) ? capabilities.length : 0;

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>受控答案实时同步到外部状态</span>
        <span className="inline-flex h-5 items-center rounded-full bg-signal/12 px-2 font-medium text-[11px] text-signal dark:bg-signal/20">
          已选 {count} 项能力
        </span>
      </div>
      <Questionnaire
        questions={MULTI_SELECT_QUESTIONS}
        answers={answers}
        onAnswersChange={setAnswers}
        onSubmit={(finalAnswers) => console.info("项目配置", finalAnswers)}
      />
    </div>
  );
}
