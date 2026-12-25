import type { ComponentDoc } from "./registry.types";

export const THINKING_LOADER_DOC: ComponentDoc = {
  slug: "thinking-loader",
  name: "Thinking Loader",
  category: "ai",
  registryName: "thinking-loader",
  createdAt: "2026-12-20",
  description:
    "轻量化智能体思考加载指示器，采用字形裁切扫光与阶段轮播，并在完成时切换为耗时文案，支持 pill、plain 与 minimal 三种形态。",
  usage: `import { ThinkingLoader } from "@/components/ui/thinking-loader";

export function AnswerStatus({ phase, onPhaseChange, done, seconds }: {
  phase: number;
  onPhaseChange: (phase: number) => void;
  done: boolean;
  seconds?: number;
}) {
  return (
    <ThinkingLoader
      phases={["正在分析上下文…", "正在检索文档…", "正在生成回复…"]}
      phase={phase}
      onPhaseChange={onPhaseChange}
      done={done}
      elapsedSeconds={seconds}
      labels={{ done: (sec) => \`已思考 \${sec} 秒\` }}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 阶段推进与完成切换",
      description:
        "使用者按业务进度受控推进 phase，最后一步切换至完成态并通过 elapsedSeconds 显示服务端返回的思考用时。",
      file: "thinking-loader/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic · 尺寸与形态组合",
      description: "同时展示 sm/md 尺寸、pill/plain 变体、循环轮播与 labels.done 自定义完成文案。",
      file: "thinking-loader/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "phases",
      type: "readonly string[]",
      defaultValue: "labels.phases",
      description: "轮播的阶段文案。",
    },
    {
      name: "interval",
      type: "number",
      defaultValue: "2200",
      description: "自动轮播间隔（毫秒），最小 200。",
    },
    {
      name: "phase",
      type: "number",
      defaultValue: "—",
      description: "受控的当前阶段索引。",
    },
    {
      name: "defaultPhase",
      type: "number",
      defaultValue: "0",
      description: "非受控的初始阶段索引。",
    },
    {
      name: "loop",
      type: "boolean",
      defaultValue: "false",
      description: "轮播到最后一个阶段后是否回到第一个。",
    },
    {
      name: "done",
      type: "boolean",
      defaultValue: "false",
      description: "进入完成态：停止计时与轮播，显示完成文案。",
    },
    {
      name: "elapsedSeconds",
      type: "number",
      defaultValue: "内部计时",
      description:
        "思考耗时（秒）；省略时从组件挂载起计时直到 done，传入后以使用者提供的耗时为准。",
    },
    {
      name: "size",
      type: '"sm" | "md"',
      defaultValue: '"md"',
      description: "尺寸。",
    },
    {
      name: "variant",
      type: '"pill" | "plain" | "minimal"',
      defaultValue: '"pill"',
      description: "形态：胶囊、无底色或无图标极简字形微光。",
    },
    {
      name: "showIcon",
      type: "boolean",
      defaultValue: "minimal 为 false，其余为 true",
      description: "是否显示前置旋转/完成图标。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "外观风格。",
    },
    {
      name: "labels",
      type: "Partial<ThinkingLoaderLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖默认阶段文案 phases 与完成文案 done(seconds)。",
    },
    {
      name: "onPhaseChange",
      type: "(phase: number) => void",
      defaultValue: "—",
      description: "自动轮播推进阶段时触发；受控时由使用者回写 phase。",
    },
  ],
  accessibility: [
    "根元素使用原生 <output> 语义标签播报实时状态，不干扰屏幕阅读器焦点。",
    "严格遵循 prefers-reduced-motion，在减弱动画偏好下关闭文字滑动与扫光动效。",
  ],
};
