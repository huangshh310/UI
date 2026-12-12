/**
 * TurnDots 的文档数据：示例清单、API 表格、可访问性说明。
 */
import TurnDotsBasicDemo from "@/demos/turn-dots/basic";
import TurnDotsInlineDemo from "@/demos/turn-dots/inline";
import TurnDotsInteractiveDemo from "@/demos/turn-dots/interactive";
import type { ComponentDoc } from "./registry.types";

export const TURN_DOTS_DOC: ComponentDoc = {
  slug: "turn-dots",
  name: "TurnDots",
  description:
    "3×3 相位状态点阵指示器：思考、执行、阅读、检索、写入、压缩六种智能体相位各有专属的纯 CSS 点阵编排与语义色，紧凑到可以放进任何一行文字。",
  category: "ai",
  registryName: "turn-dots",
  dependencies: ["clsx", "tailwind-merge"],
  usage: `import { TurnDots } from "@/components/ui/turn-dots";

export function Demo() {
  return <TurnDots phase="thinking" />;
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "basic",
      name: "六种相位总览与尺寸阶梯",
      description:
        "并排对比 thinking、execute、read、search、write、compacting 六种相位的点阵编排与语义色，以及 12/15/20px 三档行内尺寸。",
      file: "turn-dots/basic.tsx",
      Demo: TurnDotsBasicDemo,
    },
    {
      slug: "interactive",
      name: "模拟一次智能体回合",
      description:
        "相位按真实工作序（思考→阅读→检索→写入→执行→压缩）自动轮转，点击相位芯片可钉住任一相位仔细观察编排细节。",
      file: "turn-dots/interactive.tsx",
      Demo: TurnDotsInteractiveDemo,
    },
    {
      slug: "inline",
      name: "会话流水账中的行内用法",
      description:
        "点阵作为状态动词的前缀图标嵌入工具流水账，尺寸与文字基线对齐，颜色随相位语义变化。",
      file: "turn-dots/inline.tsx",
      Demo: TurnDotsInlineDemo,
    },
  ],
  api: [
    {
      name: "phase",
      type: '"thinking" | "execute" | "read" | "search" | "write" | "compacting"',
      defaultValue: "—（必填）",
      description:
        "当前智能体相位，决定点阵动画编排与语义色：闪烁、追逐、对角扫掠、来回扫描、逐格填充、向心呼吸。",
    },
    {
      name: "size",
      type: "number",
      defaultValue: "15",
      description: "点阵边长（像素）。内部以 em 为动画位移单位，缩放后动画几何保持比例。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: "相位对应的中文文案",
      description: "面向屏幕阅读器的状态描述，省略时自动使用「思考中」「执行中」等相位默认文案。",
    },
  ],
  accessibility: [
    "使用语义化 <output>（role=status）播报当前相位，点阵本身标记 aria-hidden，不产生重复播报。",
    "prefers-reduced-motion 下动画整体禁用，降级为每相位专属的静态冻结帧，相位由图案与语义色共同区分，不依赖运动。",
    "页面不可见（document.hidden）时通过 animation-play-state 暂停全部动画，避免后台标签页空转耗电。",
    "动画为纯 CSS 关键帧驱动，多实例共存没有共享时钟或 JS 定时器开销。",
  ],
};
