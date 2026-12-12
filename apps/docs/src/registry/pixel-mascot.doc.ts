/**
 * PixelMascot 的文档数据：示例清单、API 表格、可访问性说明。
 */
import PixelMascotBasicDemo from "@/demos/pixel-mascot/basic";
import PixelMascotCharactersDemo from "@/demos/pixel-mascot/characters";
import PixelMascotSquadDemo from "@/demos/pixel-mascot/squad";
import type { ComponentDoc } from "./registry.types";

export const PIXEL_MASCOT_DOC: ComponentDoc = {
  slug: "pixel-mascot",
  name: "PixelMascot",
  description:
    "16×16 像素画吉祥物：团子/猫咪/幽灵/机器人四种原创角色共享同一套情绪与动画，step-end 硬切换的浮动/跳步与两帧眨眼，眨眼相位按 label（角色名）hash 错开，working 咀嚼嘴型、happy/error 定格表情，纯 CSS 关键帧零 JS 定时器，reduced-motion 静止单帧。",
  category: "ai",
  registryName: "pixel-mascot",
  dependencies: ["clsx", "tailwind-merge"],
  usage: `import { PixelMascot } from "@/components/ui/pixel-mascot";

export function Demo() {
  return <PixelMascot mood="working" size={32} label="助手正在工作" />;
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "pixel-mascot-characters",
      name: "四种原创角色",
      description:
        "团子、猫咪、幽灵、机器人并排对照：共享 16×16 网格、五官区与情绪动画，角色只切换轮廓与调色板。",
      file: "pixel-mascot/characters.tsx",
      Demo: PixelMascotCharactersDemo,
    },
    {
      slug: "pixel-mascot-basic",
      name: "情绪谱与尺寸阶梯",
      description:
        "四种情绪并排对照：idle 缓慢浮动眨眼、working 急促跳步咀嚼、happy/error 定格表情；三档尺寸验证挤出边与受光边的立体感。",
      file: "pixel-mascot/basic.tsx",
      Demo: PixelMascotBasicDemo,
    },
    {
      slug: "pixel-mascot-squad",
      name: "眨眼相位错开与情绪交互",
      description:
        "八只吉祥物并排工作：眨眼节拍按实例 hash 错开不会同步，点击卡片在 idle/working/happy 之间轮换情绪。",
      file: "pixel-mascot/squad.tsx",
      Demo: PixelMascotSquadDemo,
    },
  ],
  api: [
    {
      name: "character",
      type: '"blob" | "cat" | "ghost" | "bot"',
      defaultValue: '"blob"',
      description:
        "角色形态：团子（圆滚、两只脚尖）、猫咪（三角立耳）、幽灵（锯齿下摆、无脚）、机器人（天线与方块脚）。角色只决定轮廓与配色，情绪帧与动画四者共用。",
    },
    {
      name: "mood",
      type: '"idle" | "working" | "happy" | "error"',
      defaultValue: '"idle"',
      description:
        "当前情绪：idle 半像素浮动眨眼，working 整像素跳步 + 嘴型咀嚼两帧交替，happy/error 为定格表情（不浮动不眨眼）。",
    },
    {
      name: "size",
      type: "number",
      defaultValue: "28",
      description:
        "渲染边长（像素）；内部始终是 16×16 像素网格，挤出边与受光边以亚像素几何呈现立体感。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: "各情绪默认文案",
      description: "覆盖可访问名称；默认为「空闲/工作中/开心/出错的吉祥物」。",
    },
  ],
  accessibility: [
    "渲染语义 role=img 并以 aria-label 暴露情绪描述，像素画本身不进入 tab 序列，是纯粹的展示性微件。",
    "全部动画使用 step-end 硬切换（两帧式），没有连续位移；prefers-reduced-motion 下动画整体禁用，定格为单帧静止画面。",
    "眨眼相位按 label（角色名）hash 错开：同一角色重挂载或列表重排后节拍保持确定性，不同名字的吉祥物不会同步眨眼，避免机械齐步的诡异感；未提供 label 时退回实例 id 保底错开。",
  ],
};
