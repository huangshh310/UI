import { DeepResearchProgressBasic } from "@/demos/deep-research-progress/basic";
import type { ComponentDoc } from "./registry.types";
export const DEEP_RESEARCH_PROGRESS_DOC: ComponentDoc = {
  slug: "deep-research-progress",
  name: "Deep Research Progress",
  category: "ai",
  registryName: "deep-research-progress",
  createdAt: "2026-12-14",
  description:
    "查看已读来源与报告章节的引用关系。选中来源查看原文，指定章节深入研究或暂停当前任务。",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  usage:
    'import { DeepResearchProgress } from "@/components/ui/deep-research-progress";\n\nexport function Research() {\n  return <DeepResearchProgress question="如何定价？" sources={[{id:"a", title:"计费规则",domain:"example.com",status:"read",sections:["s"]}]} sections={[{id:"s",title:"用量计费",status:"writing",cites:["a"]}]} />;\n}',
  specimens: [
    {
      slug: "basic",
      name: "研究订阅产品的定价方式",
      description:
        "查看已读来源与报告章节的引用关系。选中来源查看原文，指定章节深入研究或暂停当前任务。",
      file: "deep-research-progress/basic.tsx",
      Demo: DeepResearchProgressBasic,
    },
  ],
  api: [
    {
      name: "question",
      type: "string",
      defaultValue: "必填",
      description: "研究问题，作为区域的无障碍名称。",
    },
    {
      name: "sources",
      type: "ResearchSource[]",
      defaultValue: "必填",
      description: "来源标题、域名、状态、图标、关联章节、引文和标记。",
    },
    {
      name: "sections",
      type: "ResearchSection[]",
      defaultValue: "必填",
      description: "章节状态、摘要、字数、引用来源与深入研究标记。",
    },
    {
      name: "agent / elapsed",
      type: "对象 / number",
      defaultValue: "- / 0",
      description: "研究者与运行秒数。",
    },
    {
      name: "status",
      type: "running | done | stopped",
      defaultValue: "running",
      description: "决定计时、操作和动态效果。",
    },
    {
      name: "onStop / onDeeper / onOpen",
      type: "回调",
      defaultValue: "-",
      description: "停止、按章节 ID 深入研究和打开报告。",
    },
    { name: "rows", type: "number", defaultValue: "4", description: "来源列表最少展示的行数。" },
  ],
  accessibility: [
    "上下键和 Home、End 在来源间移动，Enter 固定，Escape 关闭。",
    "读屏播报研究进度，减少动效时停止流动连线。",
  ],
};
