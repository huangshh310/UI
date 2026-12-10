"use client";

/**
 * 示例：多选题型——勾选能力清单，实时计数徽标反馈已选数量。
 */
import { useState } from "react";
import { Questionnaire, type QuestionItem, type QuestionnaireAnswers } from "@matt-ui/ui";

const QUESTIONS: QuestionItem[] = [
  {
    name: "capabilities",
    title: "为你的项目启用哪些能力？",
    description: "可多选，之后可在项目设置中随时调整。",
    type: "multi",
    options: [
      { value: "ci", label: "持续集成", hint: "每次推送自动构建与测试" },
      { value: "deploy", label: "自动部署", hint: "主干合并后滚动发布到预发" },
      { value: "monitor", label: "监控告警", hint: "错误率与延迟异常电话通知" },
      { value: "review", label: "代码评审", hint: "合并前强制双人评审" },
      { value: "docs", label: "文档站点", hint: "自动生成 API 文档并托管" },
    ],
  },
  {
    name: "owner",
    title: "项目主要负责人",
    type: "text",
  },
];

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
        questions={QUESTIONS}
        answers={answers}
        onAnswersChange={setAnswers}
        onSubmit={(finalAnswers) => console.info("项目配置", finalAnswers)}
      />
    </div>
  );
}
