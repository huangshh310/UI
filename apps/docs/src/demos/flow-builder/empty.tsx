"use client";
/**
 * 示例：从空流程开始——自定义触发器与「+」菜单模板。
 */
import { FlowBuilder, type FlowTemplate } from "@matt-ui/ui";

const TRIGGERS: FlowTemplate[] = [
  { kind: "trigger", title: "Webhook 收到事件", detail: "POST /hooks/new-lead", icon: "webhook" },
  { kind: "trigger", title: "定时触发", detail: "每个工作日 9:00", icon: "schedule" },
  { kind: "trigger", title: "表单提交", detail: "官网「联系我们」", icon: "form" },
];

const TEMPLATES: FlowTemplate[] = [
  { kind: "agent", title: "交给智能体", detail: "阅读、分类、撰写" },
  { kind: "action", title: "发送邮件", detail: "Gmail", icon: "mail" },
  {
    kind: "branch",
    title: "If / else",
    detail: "按条件分成两条路径",
    icon: "branch",
    paths: [{ label: "命中" }, { label: "未命中" }],
  },
  { kind: "wait", title: "等待", detail: "1 小时", icon: "wait" },
];

export function FlowBuilderEmpty() {
  return (
    <div className="mx-auto w-full max-w-[620px]">
      <FlowBuilder
        name="线索跟进"
        defaultSteps={[]}
        triggers={TRIGGERS}
        templates={TEMPLATES}
        height={320}
      />
    </div>
  );
}
