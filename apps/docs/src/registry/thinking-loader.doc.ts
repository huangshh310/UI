import { ThinkingLoaderBasic } from "@/demos/thinking-loader/basic";
import { ThinkingLoaderClassic } from "@/demos/thinking-loader/classic";
import type { ComponentDoc } from "./registry.types";

export const THINKING_LOADER_DOC: ComponentDoc = {
  slug: "thinking-loader",
  name: "Thinking Loader",
  category: "ai",
  registryName: "thinking-loader",
  createdAt: "2026-12-20",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "轻量化智能体思考加载指示器，按阶段循环切换思考提示文案并在完成时切换为耗时胶囊，支持 pill 与 plain 两种形态。",
  usage: `import { ThinkingLoader } from "@/components/ui/thinking-loader";

export function Demo() {
  return (
    <ThinkingLoader
      phases={["正在分析上下文…", "正在检索文档…", "正在生成回复…"]}
      variant="pill"
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 阶段轮播与完成切换",
      description: "自动轮播多阶段思考提示，点击按钮可实时切换至完成态并保留思考用时。",
      file: "thinking-loader/basic.tsx",
      Demo: ThinkingLoaderBasic,
    },
    {
      slug: "classic",
      name: "Classic · 尺寸与形态组合",
      description: "同时展示 sm/md 尺寸、pill/plain 变体与 Classic 外观。",
      file: "thinking-loader/classic.tsx",
      Demo: ThinkingLoaderClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "phases / interval",
      type: "readonly string[] / number",
      defaultValue: "内置阶段 / 2000",
      description: "循环切换的阶段提示词及间隔毫秒数。",
    },
    {
      name: "phase / loop",
      type: "number / boolean",
      defaultValue: "undefined / true",
      description: "受控阶段索引与是否循环播放。",
    },
    {
      name: "done / doneLabel",
      type: "boolean / string | ((s: number) => string)",
      defaultValue: "false / 默认文案",
      description: "是否已结束思考及完成态显示文本。",
    },
    {
      name: "size / variant / surface",
      type: '"sm" | "md" / "pill" | "plain" / "clean" | "classic"',
      defaultValue: '"md" / "pill" / "clean"',
      description: "尺寸、形态与外观风格。",
    },
  ],
  accessibility: [
    "根元素使用原生 <output> 语义标签播报实时状态，不干扰屏幕阅读器焦点。",
    "严格遵循 prefers-reduced-motion，在减弱动画偏好下关闭文字滑动与扫光动效。",
  ],
};
