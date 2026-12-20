"use client";

/**
 * 示例：工作区创建引导——单选题型、选项 hint 补充说明与 write-in 自由填写。
 */
import { Questionnaire } from "@matt-ui/ui";
import { GUIDED_SETUP_QUESTIONS } from "./data";

export default function QuestionnaireGuidedSetupDemo() {
  return (
    <div className="w-full max-w-lg">
      <Questionnaire
        questions={GUIDED_SETUP_QUESTIONS}
        onSubmit={(answers) => {
          console.info("工作区配置", answers);
        }}
      />
    </div>
  );
}
