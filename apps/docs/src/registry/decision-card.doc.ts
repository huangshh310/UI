import { DecisionCardBasic } from "@/demos/decision-card/basic";
import type { ComponentDoc } from "./registry.types";

export const DECISION_CARD_DOC: ComponentDoc = {
  slug: "decision-card",
  name: "Decision Card",
  category: "ai",
  registryName: "decision-card",
  createdAt: "2026-12-14",
  description: "在聊天输入框上方集中处理智能体提问，支持按编号选择、对比预览、审批与自定义回答。",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  usage: `import { useState } from "react";
import { DecisionCard, type Decision } from "@/components/ui/decision-card";

export function Review() {
  const [decisions, setDecisions] = useState<Decision[]>([
    { id: "report", task: "周报", question: "现在发送给客户？", kind: "approval",
      facts: [{ label: "主题", value: "本周进展" }] },
  ]);
  return <DecisionCard decisions={decisions}
    onDecide={id => setDecisions(items => items.filter(item => item.id !== id))} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "排队处理三个问题",
      description: "选择消息队列、比较仪表盘布局，再审批周报。点击 Later 可折叠卡片，草稿会保留。",
      file: "decision-card/basic.tsx",
      Demo: DecisionCardBasic,
    },
  ],
  api: [
    {
      name: "decisions",
      type: "Decision[]",
      defaultValue: "必填",
      description:
        "按顺序提供 id、question、task 和 kind。decision 显示选项，pick 显示预览，approval 展示 facts 与审批按钮。",
    },
    {
      name: "decisions[].options",
      type: "DecisionOption[]",
      defaultValue: "-",
      description:
        "选项包含 id、title、summary、recommended。预览可用 preview 节点或 blocks 数组，依次填写水平位置、垂直位置、宽高百分比及可选不透明度。",
    },
    {
      name: "onDecide",
      type: "(id, answer: DecisionAnswer) => void",
      defaultValue: "-",
      description: "返回 { option }、{ text }、approve 或 decline。调用方可从列表移除已处理 ID。",
    },
    {
      name: "onLater",
      type: "(id: string) => void",
      defaultValue: "-",
      description: "用户折叠卡片时回传当前问题 ID。",
    },
    {
      name: "defaultFolded",
      type: "boolean",
      defaultValue: "false",
      description: "初始是否仅显示待处理数量。",
    },
    {
      name: "reveal",
      type: "number",
      defaultValue: "-",
      description: "改变数值时展开卡片并聚焦当前选项。",
    },
    {
      name: "labels",
      type: "Partial<DecisionCardLabels>",
      defaultValue: "-",
      description: "自定义操作、计数、分页和提示文案。",
    },
  ],
  accessibility: [
    "方向键和 Home、End 切换选项，数字键直接作答，最后一个编号进入文本框。",
    "Enter 提交，Escape 折叠并聚焦 Show。回答后自动聚焦下一项，最后一项由调用方将焦点移回输入框。",
  ],
};
