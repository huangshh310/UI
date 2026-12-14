import { DecisionLoopBasic } from "@/demos/decision-loop/basic";
import type { ComponentDoc } from "./registry.types";
export const DECISION_LOOP_DOC: ComponentDoc = {
  slug: "decision-loop",
  name: "Decision Loop",
  category: "ai",
  registryName: "decision-loop",
  createdAt: "2026-12-14",
  description: "依次检查置信度和业务规则。调整阈值，比较自动执行与人工复核的分流结果。",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  usage:
    'import { DecisionLoop } from "@/components/ui/decision-loop";\n\nexport function Review() {\n  return <DecisionLoop events={[{id:"1",title:"重复扣费",decision:{choice:"refund",scores:{refund:0.91}}}]} actions={[{id:"refund",label:"退款"}]} />;\n}',
  specimens: [
    {
      slug: "basic",
      name: "工单自动处理",
      description: "依次检查置信度和业务规则。调整阈值，比较自动执行与人工复核的分流结果。",
      file: "decision-loop/basic.tsx",
      Demo: DecisionLoopBasic,
    },
  ],
  api: [
    {
      name: "events / actions",
      type: "LoopEvent[] / LoopAction[]",
      defaultValue: "必填",
      description: "事件的 choice 对应动作 ID，scores 给出置信度。",
    },
    {
      name: "rules",
      type: "LoopRule[]",
      defaultValue: "[]",
      description: "按顺序调用 test，遇到第一项失败即转人工。",
    },
    {
      name: "model / review",
      type: "LoopModel / 对象",
      defaultValue: "-",
      description: "模型和人工复核节点，可分别传入 logo。",
    },
    {
      name: "threshold / defaultThreshold",
      type: "number",
      defaultValue: "0.85",
      description: "受控值或初始阈值，范围 0.5 至 0.95。",
    },
    { name: "autoPlay", type: "boolean", defaultValue: "true", description: "自动播放事件。" },
    {
      name: "onThresholdChange / onRoute",
      type: "回调",
      defaultValue: "-",
      description: "通知阈值变化、事件和目标 ID。",
    },
  ],
  accessibility: ["通过方向按钮调整阈值，暂停后逐项检查。Enter 打开节点详情，Esc 关闭。"],
};
