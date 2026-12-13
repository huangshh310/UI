import { BeliefTrailBasic } from "@/demos/belief-trail/basic";
import { BeliefTrailDecision } from "@/demos/belief-trail/decision";
import type { ComponentDoc } from "./registry.types";

export const BELIEF_TRAIL_DOC: ComponentDoc = {
  slug: "belief-trail",
  name: "BeliefTrail",
  category: "ai",
  registryName: "belief-trail",
  createdAt: "2026-12-13",
  dependencies: ["clsx", "tailwind-merge", "lucide-react"],
  description:
    "按阅读顺序展示每份资料如何改变智能体对同一问题的判断。轨迹标出每次变化，读完后显示结论和置信度。",
  usage: `import { BeliefTrail, type BeliefSource } from "@/components/ui/belief-trail";

const sources: BeliefSource[] = [
  { id: "plan", title: "发布计划", belief: 64, note: "两项功能有延期风险" },
  { id: "status", title: "发布清单", belief: 38 },
  { id: "review", title: "迁移进度" },
];

export function Demo() {
  return <BeliefTrail question="是否推迟上线？" sources={sources} expected={6} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "逐条阅读",
      description: "切换三个模拟问题，查看支持和反对证据如何改变判断。悬停可查看来源及依据。",
      file: "belief-trail/basic.tsx",
      Demo: BeliefTrailBasic,
    },
    {
      slug: "decision",
      name: "发布评估",
      description: "初始概率为 40%，自定义判断标签和测试助手标记。第一份资料链接至 W3C。",
      file: "belief-trail/decision.tsx",
      Demo: BeliefTrailDecision,
      directory: false,
    },
  ],
  api: [
    {
      name: "sources",
      type: "readonly BeliefSource[]",
      defaultValue: "必填",
      description:
        "按阅读顺序传入 id、title，可选 domain、icon、href、note 和 belief。belief 是读完后的肯定概率（0 至 100），省略表示正在阅读。",
    },
    {
      name: "expected",
      type: "number",
      defaultValue: "sources.length",
      description: "计划阅读总数。预留未到达的资料和结论行。",
    },
    {
      name: "prior",
      type: "number",
      defaultValue: "50",
      description: "阅读第一份资料前的肯定概率。变化值按百分点计算。",
    },
    {
      name: "labels",
      type: "{ no: string; yes: string }",
      defaultValue: "否 / 是",
      description:
        "轨迹两端和结论的文字。最终肯定概率为 45% 至 55% 时显示待定，低于 45% 时用反向概率表示否定置信度。",
    },
    {
      name: "agent",
      type: "{ id: string; name: string; color?: string }",
      defaultValue: "研究员",
      description: "智能体标识、读屏名称和标记颜色。",
    },
    { name: "title", type: "string", defaultValue: "判断轨迹", description: "卡片标题。" },
    {
      name: "question",
      type: "string",
      defaultValue: "-",
      description: "待判断的问题，卡片窄于 480px 时仅保留在无障碍名称中。",
    },
    { name: "className", type: "string", defaultValue: "-", description: "根元素样式。" },
  ],
  accessibility: [
    "阅读进度和结论由实时区域播报。来源列表会读出变化、当前概率和依据。",
    "Tab 键只聚焦带有效 HTTP 或 HTTPS 链接的资料。",
    "减少动态效果时关闭轨迹动画，回放示例直接显示结论。",
  ],
};
