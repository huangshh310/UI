import type { ComponentDoc } from "./registry.types";

export const AI_ORB_DOC: ComponentDoc = {
  slug: "ai-orb",
  name: "AI Orb",
  description:
    "AI 语音与智能体状态球（纯展示动效），支持流体光学球（aurora）、精密微型 OLED 矩阵（lattice）、双轨声纹光环（ring）与触感胶囊形态；状态文案可经 labels 覆盖。",
  category: "ai",
  registryName: "ai-orb",
  createdAt: "2026-11-22",
  usage: `import { AiOrb } from "@/components/ui/ai-orb";

export function Example({ state }: { state: "idle" | "thinking" | "listening" | "speaking" }) {
  return (
    <AiOrb
      state={state}
      variant="aurora"
      pill
      badge="Pro"
      labels={{ thinking: "Thinking…", listening: "Listening…" }}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "三形态状态球实时切换",
      description:
        "在思考、聆听、回应与待命四种状态间实时切换，同台呈现流体光学球、微型 OLED 矩阵与双轨声纹光环。",
      file: "ai-orb/basic.tsx",
    },
    {
      slug: "pills",
      name: "内联触感状态胶囊（pill 模式）",
      description: "传入 pill 与 badge 包裹为精致顶栏状态触发胶囊，适合嵌入对话流顶部或工具栏。",
      file: "ai-orb/pills.tsx",
      directory: false,
    },
    {
      slug: "tones",
      name: "四色温光学材质画廊",
      description: "同屏对比晴空蓝银、翡翠声场、暖珀微光与钛黑石墨四种光学色温。",
      file: "ai-orb/tones.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "state",
      type: '"idle" | "thinking" | "listening" | "speaking"',
      defaultValue: '"thinking"',
      description: "当前智能体状态",
    },
    {
      name: "variant",
      type: '"aurora" | "lattice" | "ring"',
      defaultValue: '"aurora"',
      description: "流体光学球、微型 OLED 矩阵或双轨声纹光环形态",
    },
    {
      name: "size",
      type: '"xs" | "sm" | "md" | "lg" | "xl"',
      defaultValue: '"md"',
      description: "尺寸规格",
    },
    {
      name: "tone",
      type: '"auto" | "signal" | "emerald" | "amber" | "mono"',
      defaultValue: '"auto"',
      description: "色彩基调，auto 自动随 state 切换语义色",
    },
    {
      name: "pill",
      type: "boolean",
      defaultValue: "false",
      description: "是否渲染为带文案的触感胶囊",
    },
    {
      name: "label",
      type: "string",
      defaultValue: "—",
      description: "当前状态的显式文案，优先于 labels；非胶囊模式下以可见文字展示。",
    },
    {
      name: "labels",
      type: "Partial<AiOrbLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖四种状态的默认文案（无障碍名称与胶囊文字）。",
    },
    {
      name: "badge",
      type: "string",
      defaultValue: "—",
      description: "胶囊模式右侧的可选元信息徽标",
    },
    {
      name: "onClick",
      type: "() => void",
      defaultValue: "—",
      description: "点击回调（传入时自动渲染为可交互按钮）",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点类名，与内置类名合并。",
    },
    {
      name: "style",
      type: "CSSProperties",
      defaultValue: "—",
      description: "根节点内联样式。",
    },
  ],
  accessibility: [
    "非交互状态使用语义化 <output> 标签并以状态文案作为 aria-label，胶囊点击态使用 <button>。",
    "胶囊模式始终显示状态文字，未提供徽标时的状态圆点仅作装饰（aria-hidden），颜色不是唯一信息来源。",
    "自动响应 prefers-reduced-motion，减弱动效时停留在平衡静态帧。",
  ],
};
