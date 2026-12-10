"use client";

/**
 * 示例：条件分支——按部署目标动态插入后续题目，进度计数实时变化。
 */
import { Questionnaire, type QuestionItem } from "@matt-ui/ui";

const QUESTIONS: QuestionItem[] = [
  {
    name: "target",
    title: "这次发布部署到哪里？",
    type: "single",
    options: [
      { value: "cloud", label: "云上托管", hint: "由平台托管运行时与扩缩容" },
      { value: "selfhost", label: "自建机房", hint: "需要额外的网络与证书配置" },
    ],
  },
  {
    name: "region",
    title: "选择部署区域",
    type: "single",
    when: (answers) => answers.target === "cloud",
    options: [
      { value: "cn-east", label: "华东", hint: "延迟最低，适合国内用户" },
      { value: "cn-north", label: "华北", hint: "覆盖北方骨干网" },
      { value: "ap-sg", label: "新加坡", hint: "面向东南亚业务" },
    ],
  },
  {
    name: "gateway",
    title: "机房网关地址",
    description: "自建机房需要配置入口网关，形如 https://gw.example.com",
    type: "text",
    when: (answers) => answers.target === "selfhost",
  },
  {
    name: "domain",
    title: "绑定自定义域名（选填）",
    type: "text",
    optional: true,
  },
];

export default function QuestionnaireBranchingDemo() {
  return (
    <div className="w-full max-w-lg">
      <p className="mb-3 text-xs text-muted-foreground">
        切换第一题的部署目标，观察分支题目出现/消失与右上角步数计数的变化。
      </p>
      <Questionnaire
        questions={QUESTIONS}
        onSubmit={(answers) => console.info("发布配置", answers)}
      />
    </div>
  );
}
