"use client";

/**
 * 示例：条件分支——按部署目标动态插入后续题目，进度计数实时变化。
 */
import { Questionnaire } from "@matt-ui/ui";
import { BRANCHING_QUESTIONS } from "./data";

export default function QuestionnaireBranchingDemo() {
  return (
    <div className="w-full max-w-lg">
      <p className="mb-3 text-xs text-muted-foreground">
        切换第一题的部署目标，观察分支题目出现/消失与右上角步数计数的变化。
      </p>
      <Questionnaire
        questions={BRANCHING_QUESTIONS}
        onSubmit={(answers) => console.info("发布配置", answers)}
      />
    </div>
  );
}
