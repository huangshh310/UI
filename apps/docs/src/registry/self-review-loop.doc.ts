import { SelfReviewLoopBasic } from "@/demos/self-review-loop/basic";
import { SelfReviewLoopClassic } from "@/demos/self-review-loop/classic";
import type { ComponentDoc } from "./registry.types";

export const SELF_REVIEW_LOOP_DOC: ComponentDoc = {
  slug: "self-review-loop",
  name: "Self Review Loop",
  category: "ai",
  registryName: "self-review-loop",
  createdAt: "2026-12-20",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "双智能体起草与评审迭代循环组件，按轮次呈现草稿、评审意见、评分轨迹以及是否达到通过阈值。",
  usage: `import { SelfReviewLoop } from "@/components/ui/self-review-loop";

export function Demo() {
  return (
    <SelfReviewLoop
      task="撰写版本发布说明"
      threshold={8.5}
      rounds={[
        { id: "r1", draft: "初稿内容", critique: "需补充迁移示例", score: 6.5 },
        { id: "r2", draft: "修订内容", critique: "符合发布标准", score: 9.0 },
      ]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 多轮迭代与评分收敛",
      description: "展示三轮起草与自评过程，点击任意轮次可展开对比草稿内容与评审反馈。",
      file: "self-review-loop/basic.tsx",
      Demo: SelfReviewLoopBasic,
    },
    {
      slug: "classic",
      name: "Classic · 评审进行中状态",
      description: "Classic 外托盘样式，展示当前处于评审阶段（reviewing）的迭代状态。",
      file: "self-review-loop/classic.tsx",
      Demo: SelfReviewLoopClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "rounds",
      type: "readonly ReviewRound[]",
      defaultValue: "必填",
      description: "轮次数组，包含 draft、critique、score 与 phase。",
    },
    {
      name: "writer / critic",
      type: "ReviewAgent",
      defaultValue: "默认内置",
      description: "起草智能体与评审智能体的名称与标识色。",
    },
    {
      name: "threshold / maxRounds",
      type: "number / number",
      defaultValue: "8.0 / 5",
      description: "通过分数阈值与最大迭代轮数上限。",
    },
    {
      name: "task / title",
      type: "string / string",
      defaultValue: "undefined",
      description: "任务目标说明与面板标题。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "Clean 卡片或 Classic 外托盘样式。",
    },
  ],
  accessibility: [
    "轮次展开触发器采用原生 button 并暴露 aria-expanded，评分状态汇总使用语义 output 输出。",
    "遵循 prefers-reduced-motion，在减弱动画模式下直接切换展开状态。",
  ],
};
