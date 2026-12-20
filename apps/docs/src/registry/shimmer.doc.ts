import type { ComponentDoc } from "./registry.types";

export const SHIMMER_DOC: ComponentDoc = {
  slug: "shimmer",
  name: "Shimmer",
  description: "面向 AI 流式等待态的微光扫掠文字与首字到达前多行骨架原语，支持胶囊与卡片变体。",
  category: "ai",
  registryName: "shimmer",
  createdAt: "2026-11-23",
  usage: `import { Shimmer, ShimmerLines } from "@/components/ui/shimmer";

export function Example() {
  return <Shimmer variant="pill" tone="signal">正在深度推理…</Shimmer>;
}`,
  specimens: [
    {
      slug: "basic",
      name: "流式微光状态文案",
      description: "底层保持实色对比度，表层扫掠柔和光泽，支持随时切回静态展示。",
      file: "shimmer/basic.tsx",
    },
    {
      slug: "lines",
      name: "多行流式段落骨架",
      description: "首字 Token 尚未到达时的多行错落流式骨架，支持 card 发丝容器与内置忙碌播报。",
      file: "shimmer/lines.tsx",
      directory: false,
    },
    {
      slug: "variants",
      name: "胶囊形态与色调组合",
      description: "组合 pill 形态、muted / foreground / signal 色调与紧凑骨架条。",
      file: "shimmer/variants.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "children",
      type: "ReactNode",
      defaultValue: "—",
      description: "微光扫掠的文案内容。",
    },
    {
      name: "as",
      type: '"span" | "p" | "div"',
      defaultValue: '"span"',
      description: "渲染的语义元素标签。",
    },
    {
      name: "speed",
      type: '"slow" | "normal" | "fast"',
      defaultValue: '"normal"',
      description: "微光扫掠节奏。",
    },
    {
      name: "active",
      type: "boolean",
      defaultValue: "true",
      description: "是否开启微光扫掠，false 时退化为静态文字。",
    },
    {
      name: "size",
      type: '"xs" | "sm" | "md"',
      defaultValue: '"xs"',
      description: "字号阶梯。",
    },
    {
      name: "tone",
      type: '"muted" | "foreground" | "signal"',
      defaultValue: '"muted"',
      description: "文本语义色调。",
    },
    {
      name: "variant",
      type: '"default" | "pill"',
      defaultValue: '"default"',
      description: "展示形态：内联文案或发丝边框胶囊。",
    },
    {
      name: "ShimmerLines.lines",
      type: "number",
      defaultValue: "3",
      description: "流式段落占位行数（1–8）。",
    },
    {
      name: "ShimmerLines.size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "骨架条粗细与行距密度。",
    },
    {
      name: "ShimmerLines.variant",
      type: '"default" | "card"',
      defaultValue: '"default"',
      description: "无框或发丝圆角卡片容器。",
    },
    {
      name: "ShimmerLines.tone",
      type: '"muted" | "subtle"',
      defaultValue: '"muted"',
      description: "骨架条明暗层次。",
    },
    {
      name: "ShimmerLines.label",
      type: "string",
      defaultValue: '"正在生成回复…"',
      description: "屏幕阅读器播报的状态文案，可按语言覆盖。",
    },
  ],
  accessibility: [
    "光泽装饰层标记 aria-hidden，屏幕阅读器仅读取一次真实文本，避免重复播报且保障双主题 >= 4.5:1 对比度。",
    "ShimmerLines 声明 role='status' 与 aria-busy='true'，开启减少动态效果时自动停用脉冲。",
  ],
};
