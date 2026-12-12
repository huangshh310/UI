import TipsPanelBasicDemo from "@/demos/tips-panel/basic";
import type { ComponentDoc } from "./registry.types";

export const TIPS_PANEL_DOC: ComponentDoc = {
  slug: "tips-panel",
  name: "Tips Panel",
  description:
    "大卡片中的三列短提示网格，格间靠留白分隔：每条提示一个动作按钮，点击后原地转为绿色对勾完成态、文字变淡、标题区计数逐位滚动，全部完成时出现绿色徽章。",
  category: "ai",
  registryName: "tips-panel",
  dependencies: ["class-variance-authority", "lucide-react"],
  createdAt: "2026-12-12",
  usage: `import { TipsPanel } from "@/components/ui/tips-panel";

export function Example() {
  return (
    <TipsPanel
      title="小提示"
      tips={[
        { id: "invite", title: "邀请你的团队", description: "在同一工作区协作。", actionLabel: "邀请" },
        { id: "plans", title: "准备好升级了吗", description: "无限席位。", actionLabel: "查看套餐", actionTone: "primary" },
      ]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "三列上手提示网格",
      description:
        "六条提示含白底灰边与黑底两类动作按钮；点击后按钮变为绿色「已完成」、标题与描述变淡，右上角计数逐位滚动 +1，全部完成时出现绿色徽章。",
      file: "tips-panel/basic.tsx",
      Demo: TipsPanelBasicDemo,
    },
  ],
  api: [
    {
      name: "tips",
      type: "TipsPanelItem[]",
      defaultValue: "必填",
      description: "提示数组，含 id、title、description、actionLabel、actionTone 与初始 done",
    },
    { name: "title", type: "string", defaultValue: '"小提示"', description: "面板标题" },
    { name: "description", type: "string", defaultValue: "—", description: "标题下方说明" },
    {
      name: "onAction",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "执行某条提示的动作时触发一次",
    },
    {
      name: "onClose",
      type: "() => void",
      defaultValue: "—",
      description: "点击「不再显示」时触发；提供后显示底部关闭区",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根节点附加类名" },
  ],
  accessibility: [
    "提示网格带 group 名称；每条提示的动作是原生 button，完成后禁用并显示「已完成」，避免重复触发。",
    "完成态同时使用绿色对勾、文字变淡与文案变化表达，不只依赖颜色；全部完成时标题旁出现徽章。",
    "完成计数对读屏以「n / m 已完成」完整播报，逐位滚动的数字列全部 aria-hidden。",
    "面板标题作为 section 的可访问名称；完成态过渡遵循 prefers-reduced-motion。",
  ],
};
