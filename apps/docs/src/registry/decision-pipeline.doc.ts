import { DecisionPipelineBasic } from "@/demos/decision-pipeline/basic";
import type { ComponentDoc } from "./registry.types";
export const DECISION_PIPELINE_DOC: ComponentDoc = {
  slug: "decision-pipeline",
  name: "Decision Pipeline",
  category: "ai",
  registryName: "decision-pipeline",
  createdAt: "2026-12-14",
  description: "沿连线查看结构化结果的传递，逐步核对模型调用、置信度、耗时和成本。",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  usage:
    'import { DecisionPipeline } from "@/components/ui/decision-pipeline";\n\nexport function Pipeline() {\n  return <DecisionPipeline steps={[{ id:"route", label:"分类", kind:"route" }]} runs={[{\n    id:"1", title:"发票抬头变更", results:{ route:{ value:"billing", ms:1.3, cost:0.0001 } },\n    action:{ label:"财务", status:"已分派" }\n  }]} />;\n}',
  specimens: [
    {
      slug: "basic",
      name: "重复扣款的退款判断",
      description: "沿连线查看结构化结果的传递，逐步核对模型调用、置信度、耗时和成本。",
      file: "decision-pipeline/basic.tsx",
      Demo: DecisionPipelineBasic,
    },
  ],
  api: [
    {
      name: "steps",
      type: "PipeStep[]",
      defaultValue: "必填",
      description: "步骤 ID、类型、标题和提问。",
    },
    {
      name: "runs",
      type: "PipeRun[]",
      defaultValue: "必填",
      description: "请求标题、来源、正文、results 和最终 action。",
    },
    {
      name: "results",
      type: "Record<string, PipeResult>",
      defaultValue: "-",
      description:
        "每一步的 value、score、wire、耗时 ms 和费用 cost。缺失标记为 missing，未调用的步骤跳过。",
    },
    {
      name: "autoPlay",
      type: "boolean",
      defaultValue: "true",
      description: "循环播放；减少动态效果时展示完成状态。",
    },
  ],
  accessibility: ["暂停后可前后切换，Enter 打开输入输出托盘，Esc 关闭。"],
};
