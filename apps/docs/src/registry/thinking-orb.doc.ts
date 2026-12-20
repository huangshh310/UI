import type { ComponentDoc } from "./registry.types";

export const THINKING_ORB_DOC: ComponentDoc = {
  slug: "thinking-orb",
  name: "ThinkingOrb",
  description:
    "零依赖 WebGL 液态丝绸思考球，基于球面域扭曲流体着色器实现 9 种 AI 认知态的通透云雾色温与形态平滑演进，支持凹槽托盘、呼吸光环、指针视差与微光状态胶囊。",
  category: "ai",
  registryName: "thinking-orb",
  createdAt: "2026-11-23",
  usage: `import { ThinkingOrb } from "@/components/ui/thinking-orb";

export function Example({ state }: { state: "working" | "searching" }) {
  return (
    <ThinkingOrb
      state={state}
      variant="halo"
      size={72}
      showLabel
      labels={{ searching: "Searching docs", ariaLabel: (label) => \`Agent: \${label}\` }}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "液态丝绸认知态切换",
      description:
        "点击底部状态胶囊，观察球面云雾流体在 6 种典型 AI 认知态间的平滑色温与流速演进。",
      file: "thinking-orb/basic.tsx",
    },
    {
      slug: "variants",
      name: "外观变体与内联状态胶囊",
      description: "对比 minimal 无框悬浮、framed 凹槽托盘与 halo 柔光环，及右侧状态标签组合。",
      file: "thinking-orb/variants.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "全部 9 种认知状态矩阵",
      description:
        "完整预览 working、searching、solving、listening、breathing 等 9 种流体色温与动效编排。",
      file: "thinking-orb/states.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "state",
      type: '"working" | "searching" | "solving" | "listening" | "connecting" | "weaving" | "composing" | "breathing" | "shaping"',
      defaultValue: '"working"',
      description: "液态流体球当前的认知色温与运动形态。",
    },
    {
      name: "variant",
      type: '"minimal" | "framed" | "halo"',
      defaultValue: '"minimal"',
      description: "外观风格：无框悬浮、柔和凹槽托盘或轻盈呼吸光环。",
    },
    {
      name: "size",
      type: "number",
      defaultValue: "64",
      description: "画布直径（像素）。",
    },
    {
      name: "speed",
      type: "number",
      defaultValue: "1",
      description: "动画时间推进倍速。",
    },
    {
      name: "showLabel",
      type: "boolean",
      defaultValue: "false",
      description: "是否展示带脉冲点的认知状态胶囊。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: "labels[state]",
      description: "当前状态的自定义文案；传入时自动展示状态胶囊。",
    },
    {
      name: "labelPlacement",
      type: '"bottom" | "right"',
      defaultValue: '"bottom"',
      description: "状态胶囊相对球体的方位。",
    },
    {
      name: "labels",
      type: "Partial<ThinkingOrbLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖 9 种状态的默认文案与 ariaLabel(label) 无障碍名称模板。",
    },
    {
      name: "interactive",
      type: "boolean",
      defaultValue: "false",
      description: "是否启用悬浮微放大与发丝边框高亮。",
    },
    {
      name: "dark",
      type: "boolean",
      defaultValue: "自动跟随主题",
      description: "强制指定深浅粒子极性。",
    },
    {
      name: "paused",
      type: "boolean",
      defaultValue: "false",
      description: "暂停动画循环，定格当前帧。",
    },
    {
      name: "aria-label",
      type: "string",
      defaultValue: "labels.ariaLabel(label)",
      description: "整体覆盖无障碍名称。",
    },
  ],
  accessibility: [
    "使用语义化 <output> 标签承载状态，aria-label 由 labels.ariaLabel 模板生成并可整体覆盖，内部 <canvas> 标记 aria-hidden。",
    "自动响应 prefers-reduced-motion 与 IntersectionObserver 视口可见性，离屏时停止重绘。",
  ],
};
