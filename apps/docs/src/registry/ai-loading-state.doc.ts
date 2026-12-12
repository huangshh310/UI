import AiLoadingStateBasicDemo from "@/demos/ai-loading-state/basic";
import AiLoadingStatePhasesDemo from "@/demos/ai-loading-state/phases";
import type { ComponentDoc } from "./registry.types";

export const AI_LOADING_STATE_DOC: ComponentDoc = {
  slug: "ai-loading-state",
  name: "AiLoadingState",
  description:
    "精密 3×3 光学余晖像素矩阵智能体加载器，支持 drive、dots、orbit、surfer 四种平滑编排、单层扫光动词、多阶段轮播说明与实时等宽计时器。",
  category: "ai",
  registryName: "ai-loading-state",
  dependencies: ["class-variance-authority", "clsx", "tailwind-merge"],
  createdAt: "2026-11-24",
  usage: `import { AiLoadingState } from "@/components/ui/ai-loading-state";

export function Example() {
  return <AiLoadingState pattern="orbit" variant="pill" label="推演中" />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "光学余晖点阵与三种落位形态",
      description:
        "在 Drive、Dots、Orbit、Surfer 四种 3×3 余晖编排间切换，对比内联流、胶囊与上下文卡片形态。",
      file: "ai-loading-state/basic.tsx",
      Demo: AiLoadingStateBasicDemo,
    },
    {
      slug: "phases",
      name: "阶段轮播与思考完成态",
      description:
        "阶段动词自动轮播并实时计秒，完成后像素矩阵让位给对勾与「已思考 N 秒」，阶段记录随行高过渡展开。",
      file: "ai-loading-state/phases.tsx",
      Demo: AiLoadingStatePhasesDemo,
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
      name: "variant / size",
      type: '"inline" | "pill" | "card" / "sm" | "md" | "lg"',
      defaultValue: '"inline" / "md"',
      description: "无框内联、发丝圆胶囊或上下文卡片外观与尺寸阶梯。",
    },
    {
      name: "label / detail / steps",
      type: "string / string / string[]",
      defaultValue: '"思考中" / — / —',
      description: "扫光动词文案、阶段说明副文案与自动轮播动词列表。",
    },
    {
      name: "showElapsed / elapsedSeconds",
      type: "boolean / number",
      defaultValue: "true / 自动递增",
      description: "是否显示等宽耗时计时器与受控耗时秒数。",
    },
    {
      name: "paused",
      type: "boolean",
      defaultValue: "false",
      description: "暂停像素矩阵动效与耗时计时。",
    },
  ],
  accessibility: [
    '使用语义化 <output aria-live="polite"> 播报加载状态，像素矩阵标记 aria-hidden。',
    "计时数字采用 tabular-nums 等宽字形，避免实时刷新引起横向抖动。",
  ],
};
