"use client";

/**
 * 示例：工作区创建引导——单选题型、选项 hint 补充说明与 write-in 自由填写。
 */
import { Questionnaire, type QuestionItem } from "@matt-ui/ui";

const QUESTIONS: QuestionItem[] = [
  {
    name: "scene",
    title: "这个工作区主要用来做什么？",
    description: "我们会按用途预置默认模板与集成。",
    type: "single",
    options: [
      { value: "product", label: "产品研发", hint: "需求、迭代与缺陷跟踪一体化" },
      { value: "design", label: "设计协作", hint: "评审、标注与版本沉淀" },
      { value: "ops", label: "运维值班", hint: "告警响应与变更审批流水线" },
    ],
  },
  {
    name: "size",
    title: "团队规模大约多少人？",
    type: "single",
    writeIn: true,
    options: [
      { value: "small", label: "10 人以内", hint: "推荐免费版" },
      { value: "medium", label: "10 - 50 人", hint: "推荐团队版" },
      { value: "large", label: "50 人以上", hint: "推荐企业版，含 SSO 与审计日志" },
    ],
  },
  {
    name: "workspace",
    title: "给工作区起个名字",
    description: "可随时在设置中修改，仅用于展示。",
    type: "text",
  },
  {
    name: "invite",
    title: "邀请第一批成员（邮箱，选填）",
    type: "text",
    optional: true,
  },
];

export default function QuestionnaireGuidedSetupDemo() {
  return (
    <div className="w-full max-w-lg">
      <Questionnaire
        questions={QUESTIONS}
        onSubmit={(answers) => {
          // 演示环境仅打印结果；真实场景提交到创建工作区接口
          console.info("工作区配置", answers);
        }}
      />
    </div>
  );
}
