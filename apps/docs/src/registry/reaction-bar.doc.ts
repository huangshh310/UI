import ReactionBarBasicDemo from "@/demos/reaction-bar/basic";
import type { ComponentDoc } from "./registry.types";

export const REACTION_BAR_DOC: ComponentDoc = {
  slug: "reaction-bar",
  name: "Reaction Bar",
  description:
    "点赞、评论、转发与分享收进同一枚胶囊：激活时心形填充红色、转发变绿并弹簧感 pop，计数逐位垂直滚动、进位时高位自动补位，再次点击滚回原值。",
  category: "ai",
  registryName: "reaction-bar",
  dependencies: ["class-variance-authority", "lucide-react"],
  createdAt: "2026-12-12",
  usage: `import { ReactionBar } from "@/components/ui/reaction-bar";

export function Example() {
  return <ReactionBar defaultActiveIds={["like"]} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "AI 回答的逐位滚动反馈条",
      description:
        "四项反应默认为 128 / 24 / 9；点击点赞心形填充红色并 pop、128 逐位滚动到 129，转发激活变绿，再次点击图标恢复描边、数字滚回。",
      file: "reaction-bar/basic.tsx",
      Demo: ReactionBarBasicDemo,
    },
  ],
  api: [
    {
      name: "reactions",
      type: "ReactionBarItem[]",
      defaultValue: "内置四项",
      description: "反应项数组，含 id、kind、label、count、active 与可选 icon",
    },
    {
      name: "activeIds",
      type: "string[]",
      defaultValue: "—",
      description: "受控的激活项 id 列表",
    },
    {
      name: "defaultActiveIds",
      type: "string[]",
      defaultValue: "—",
      description: "非受控的初始激活项 id 列表",
    },
    {
      name: "onReact",
      type: "(id: string, active: boolean) => void",
      defaultValue: "—",
      description: "任一项切换时触发",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根节点附加类名" },
  ],
  accessibility: [
    "根节点是带名称的 group；每个反应项是原生 button 并使用 aria-pressed 表达激活状态。",
    "按钮的可访问名称包含计数，例如「点赞，128」；逐位滚动的数字列全部 aria-hidden，读屏不受中间态干扰。",
    "分享等无计数项只播报标签；图标全部 aria-hidden。",
    "prefers-reduced-motion 下取消 pop 弹跳与数字滚动，直接切换终态。",
  ],
};
