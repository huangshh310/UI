import { ThinkingStateBasic } from "@/demos/thinking-state/basic";
import { ThinkingStateClassic } from "@/demos/thinking-state/classic";
import type { ComponentDoc } from "./registry.types";

export const THINKING_STATE_DOC: ComponentDoc = {
  slug: "thinking-state",
  name: "Thinking State",
  category: "ai",
  registryName: "thinking-state",
  createdAt: "2026-12-20",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "分步推理与资料检索过程面板，逐步推进思维步骤、展示已查阅来源徽章与可扩展引用，并在完成后支持折叠汇总。",
  usage: `import { ThinkingState } from "@/components/ui/thinking-state";

export function Demo() {
  return (
    <ThinkingState
      steps={[
        { id: "s1", label: "检索知识库", sources: [{ label: "接口文档", href: "https://example.com" }] },
        { id: "s2", label: "整理结论" },
      ]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 分步推进与来源胶囊",
      description: "自动推进各推理步骤并渲染来源链接胶囊，支持点击展开更多来源与折叠面板。",
      file: "thinking-state/basic.tsx",
      Demo: ThinkingStateBasic,
    },
    {
      slug: "classic",
      name: "Classic · 托盘式推理记录",
      description: "Classic 外观下的分步推理面板，适合嵌入消息流与诊断助手卡片。",
      file: "thinking-state/classic.tsx",
      Demo: ThinkingStateClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "steps",
      type: "readonly ThinkingStep[]",
      defaultValue: "必填",
      description: "推理步骤列表，每步可附带 sources 与 moreSources。",
    },
    {
      name: "stepMs / loop",
      type: "number / boolean",
      defaultValue: "1200 / false",
      description: "每步推进间隔毫秒数及是否循环演示。",
    },
    {
      name: "collapseOnDone / doneLabel",
      type: "boolean / string",
      defaultValue: "true / '思考完成'",
      description: "完成后是否自动折叠与汇总标题文本。",
    },
    {
      name: "onDone / surface",
      type: "(seconds: number) => void / 'clean' | 'classic'",
      defaultValue: "undefined / 'clean'",
      description: "全部步骤完成回调与外观模式。",
    },
  ],
  accessibility: [
    "所有外部来源链接均执行 http:/https: 协议白名单校验，自动过滤不安全协议。",
    "折叠触发器使用原生 button 并声明 aria-expanded，步骤状态通过文本明确表达。",
  ],
};
