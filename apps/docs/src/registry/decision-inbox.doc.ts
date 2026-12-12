import DecisionInboxBasicDemo from "@/demos/decision-inbox/basic";
import type { ComponentDoc } from "./registry.types";

export const DECISION_INBOX_DOC: ComponentDoc = {
  slug: "decision-inbox",
  name: "Decision Inbox",
  description:
    "白卡列表承载等待拍板的决策：每项给出两个快捷答案，回答后被选答案原地变为绿色确认，整行折叠收起、计数递减，全部答完进入空态。",
  category: "ai",
  registryName: "decision-inbox",
  dependencies: ["class-variance-authority", "lucide-react"],
  createdAt: "2026-12-12",
  usage: `import { DecisionInbox } from "@/components/ui/decision-inbox";

export function Example() {
  return (
    <DecisionInbox
      decisions={[
        {
          id: "renew",
          question: "为设计团队续费 Figma？",
          agent: "财务助手",
          ago: "12 分钟前",
          context: "12 席 · $1,800 / 年",
          options: [
            { id: "renew", label: "续费", tone: "primary" },
            { id: "adjust", label: "调整席位" },
          ],
        },
      ]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "三条待答决策",
      description:
        "增长、续费、部署三类请求混合展示；点击答案后行内闪现绿色确认并可撤回，约一秒后折叠收起、计数递减，第三行支持自定义回答，全部答完出现空态。",
      file: "decision-inbox/basic.tsx",
      Demo: DecisionInboxBasicDemo,
    },
  ],
  api: [
    {
      name: "decisions",
      type: "DecisionInboxItem[]",
      defaultValue: "必填",
      description: "决策事项数组，含 question、agent、ago、context、options 与 allowCustom",
    },
    {
      name: "title",
      type: "string",
      defaultValue: '"待你决定"',
      description: "面板可访问名称（不提供可视化标题）",
    },
    { name: "description", type: "string", defaultValue: "—", description: "计数行旁的说明" },
    {
      name: "onDecide",
      type: "(decisionId: string, optionId: string) => void",
      defaultValue: "—",
      description: "选择某个答案时触发",
    },
    {
      name: "onAnswer",
      type: "(decisionId: string, optionId: string) => void",
      defaultValue: "—",
      description: "onDecide 的别名；同时传入时两者都会触发",
    },
    {
      name: "onUndo",
      type: "(decisionId: string) => void",
      defaultValue: "—",
      description: "确认期间撤回选择时触发",
    },
    {
      name: "onCustomAnswer",
      type: "(decisionId: string, text: string) => void",
      defaultValue: "—",
      description: "提交自定义回答时触发",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根节点附加类名" },
  ],
  accessibility: [
    "根节点是带名称的 section；每条决策使用 article，选项组以问题文本作为可访问名称。",
    "选项是原生 button，可用 Tab 与 Enter/Space 操作；折叠中的行通过 aria-hidden 与 inert 退出可访问树。",
    "选择结果通过 polite live region 播报；撤回按钮使用明确文案而非仅有图标。",
    "等待计数以文本呈现，不只依赖颜色或图形；折叠动画遵循 prefers-reduced-motion。",
  ],
};
