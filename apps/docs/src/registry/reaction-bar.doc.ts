import type { ComponentDoc } from "./registry.types";

export const REACTION_BAR_DOC: ComponentDoc = {
  slug: "reaction-bar",
  name: "Reaction Bar",
  description:
    "点赞、评论、转发与分享收进同一枚胶囊，反应项与计数由使用者提供，激活状态支持受控与非受控：激活时心形填充红色、转发变绿并弹簧感 pop，计数逐位垂直滚动、进位时高位自动补位，再次点击滚回原值。",
  category: "ai",
  registryName: "reaction-bar",
  createdAt: "2026-12-12",
  usage: `import { ReactionBar, type ReactionBarItem } from "@/components/ui/reaction-bar";
import { useState } from "react";

export function AnswerFeedback({ initial, submitReaction }: {
  initial: ReactionBarItem[];
  submitReaction: (id: string, active: boolean) => Promise<void>;
}) {
  // 受控：激活项与计数都由使用者持有，组件只回调
  const [reactions, setReactions] = useState(initial);
  const [activeIds, setActiveIds] = useState<string[]>([]);
  return (
    <ReactionBar
      reactions={reactions}
      activeIds={activeIds}
      labels={{ group: "回答反馈" }}
      onReact={(id, active) => {
        setActiveIds((prev) => (active ? [...prev, id] : prev.filter((x) => x !== id)));
        setReactions((prev) =>
          prev.map((item) =>
            item.id === id && item.count !== undefined
              ? { ...item, count: item.count + (active ? 1 : -1) }
              : item,
          ),
        );
        void submitReaction(id, active);
      }}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "AI 回答的逐位滚动反馈条",
      description:
        "非受控：反应项来自示例数据 128 / 24 / 9；点击点赞心形填充红色并 pop、128 逐位滚动到 129，转发激活变绿，再次点击图标恢复描边、数字滚回。",
      file: "reaction-bar/basic.tsx",
    },
    {
      slug: "controlled",
      name: "受控激活与计数",
      description:
        "activeIds + onReact 受控：使用者在回调中同时更新激活项与计数，组件不自行修改计数。",
      file: "reaction-bar/controlled.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "reactions",
      type: "ReactionBarItem[]",
      defaultValue: "必填",
      description: "反应项数组，含 id、kind、label、count、active 与可选 icon；由使用者提供",
    },
    {
      name: "activeIds",
      type: "string[]",
      defaultValue: "—",
      description: "受控的激活项 id 列表；受控时计数也由使用者更新",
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
    {
      name: "labels",
      type: "Partial<ReactionBarLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖按钮组名称 group 与带计数按钮名称 itemWithCount(label, count)",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根节点附加类名" },
  ],
  accessibility: [
    "根节点是带名称的 group（默认「消息操作」，可经 labels.group 覆盖）；每个反应项是原生 button 并使用 aria-pressed 表达激活状态。",
    "按钮的可访问名称包含计数，例如「点赞，128」；逐位滚动的数字列全部 aria-hidden，读屏不受中间态干扰。",
    "分享等无计数项只播报标签；图标全部 aria-hidden。",
    "prefers-reduced-motion 下取消 pop 弹跳与数字滚动，直接切换终态。",
  ],
};
