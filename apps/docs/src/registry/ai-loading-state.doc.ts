import type { ComponentDoc } from "./registry.types";

export const AI_LOADING_STATE_DOC: ComponentDoc = {
  slug: "ai-loading-state",
  name: "AiLoadingState",
  description:
    "精密 3×3 光学余晖像素矩阵智能体加载器，支持 drive、dots、orbit、surfer 四种平滑编排、单层扫光动词、多阶段受控/非受控轮播与实时等宽计时器。",
  category: "ai",
  registryName: "ai-loading-state",
  createdAt: "2026-11-24",
  usage: `import { AiLoadingState } from "@/components/ui/ai-loading-state";

export function Example() {
  return (
    <AiLoadingState
      pattern="orbit"
      variant="pill"
      steps={["梳理上下文", "核对类型", "组织回答"]}
      labels={{ defaultLabel: "思考中" }}
      formatElapsed={(seconds) => \`\${seconds.toFixed(1)}s\`}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "光学余晖点阵与三种落位形态",
      description:
        "在 Drive、Dots、Orbit、Surfer 四种 3×3 余晖编排间切换，对比内联流、胶囊与上下文卡片形态。",
      file: "ai-loading-state/basic.tsx",
    },
    {
      slug: "phases",
      name: "阶段轮播与思考完成态",
      description:
        "阶段动词自动轮播并实时计秒，完成后像素矩阵让位给对勾与「已思考 N 秒」，阶段记录随行高过渡展开。",
      file: "ai-loading-state/phases.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "pattern",
      type: '"drive" | "dots" | "orbit" | "surfer"',
      defaultValue: '"drive"',
      description: "3×3 光学点阵的运动编排模式。",
    },
    {
      name: "variant",
      type: '"inline" | "pill" | "card"',
      defaultValue: '"inline"',
      description: "无框内联、发丝圆胶囊或上下文卡片外观。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "尺寸阶梯。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: "labels.defaultLabel",
      description: "扫光动词文案；未提供 steps 时显示。",
    },
    {
      name: "detail",
      type: "string",
      defaultValue: "—",
      description: "阶段说明副文案。",
    },
    {
      name: "steps",
      type: "readonly string[]",
      defaultValue: "—",
      description: "多阶段自动轮播动词列表。",
    },
    {
      name: "step",
      type: "number",
      defaultValue: "—",
      description: "受控的当前阶段索引（配合 steps 使用）。",
    },
    {
      name: "defaultStep",
      type: "number",
      defaultValue: "0",
      description: "非受控的初始阶段索引。",
    },
    {
      name: "stepInterval",
      type: "number",
      defaultValue: "2400",
      description: "阶段自动轮播间隔（毫秒），最小 200。",
    },
    {
      name: "showElapsed",
      type: "boolean",
      defaultValue: "true",
      description: "是否显示等宽耗时计时器。",
    },
    {
      name: "elapsedSeconds",
      type: "number",
      defaultValue: "自动递增",
      description: "受控耗时秒数。",
    },
    {
      name: "formatElapsed",
      type: "(seconds: number) => string",
      defaultValue: "labels.elapsed",
      description: "覆盖耗时文本格式化。",
    },
    {
      name: "paused",
      type: "boolean",
      defaultValue: "false",
      description: "暂停像素矩阵动效、阶段轮播与耗时计时。",
    },
    {
      name: "labels",
      type: "Partial<AiLoadingStateLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖默认动词文案与耗时格式化模板。",
    },
    {
      name: "onStepChange",
      type: "(step: number) => void",
      defaultValue: "—",
      description: "自动轮播推进到下一阶段索引时触发。",
    },
  ],
  accessibility: [
    '使用语义化 <output aria-live="polite"> 播报加载状态，像素矩阵与计时数字标记 aria-hidden。',
    "计时数字采用 tabular-nums 等宽字形，动效自动遵循 prefers-reduced-motion。",
  ],
};
