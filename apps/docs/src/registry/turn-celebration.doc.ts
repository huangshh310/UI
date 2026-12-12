/**
 * TurnCelebration 的文档数据：示例清单、API 表格、可访问性说明。
 */
import TurnCelebrationBasicDemo from "@/demos/turn-celebration/basic";
import TurnCelebrationInteractiveDemo from "@/demos/turn-celebration/interactive";
import type { ComponentDoc } from "./registry.types";

export const TURN_CELEBRATION_DOC: ComponentDoc = {
  slug: "turn-celebration",
  name: "TurnCelebration",
  description:
    "回合完成时，依次勾选每个步骤，或从中心星向各步骤点亮连线。每个回合只播放一次，重新打开会话时保留完成状态。",
  category: "ai",
  registryName: "turn-celebration",
  dependencies: ["clsx", "tailwind-merge", "class-variance-authority"],
  usage: `import { TurnCelebration } from "@/components/ui/turn-celebration";

export function Demo() {
  return (
    <TurnCelebration
      turnId="turn-42"
      completedAt={Date.now()}
      steps={[
        { id: "s1", label: "读取上下文" },
        { id: "s2", label: "改写实现" },
        { id: "s3", label: "运行测试" },
      ]}
    />
  );
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "basic",
      name: "版本发布",
      description: "切换步骤和星座两种样式，或点击重播。每次预览都会创建一个新的示例回合。",
      file: "turn-celebration/basic.tsx",
      Demo: TurnCelebrationBasicDemo,
    },
    {
      slug: "interactive",
      name: "重新展开已完成的回合",
      description:
        "完成一次代码审查后，收起再展开，或切换显示样式。当前回合保留完成状态，完成下一回合时会再次播放。",
      file: "turn-celebration/interactive.tsx",
      Demo: TurnCelebrationInteractiveDemo,
    },
  ],
  api: [
    {
      name: "turnId",
      type: "string",
      defaultValue: "—（必填）",
      description:
        "回合的唯一标识。同一回合重新挂载时不重播。切换回合时使用 key={turnId} 重新挂载组件。",
    },
    {
      name: "completedAt",
      type: "number",
      defaultValue: "undefined",
      description:
        "回合完成时刻的毫秒时间戳。仅在完成后的 4 秒内播放。省略、已过期或时间在未来时直接显示完成状态。",
    },
    {
      name: "steps",
      type: "{ id: string; label: string }[]",
      defaultValue: "—（必填）",
      description: "已完成的步骤清单。庆祝动画是装饰性的，步骤状态始终由文本承载。",
    },
    {
      name: "variant",
      type: '"steps" | "constellation"',
      defaultValue: '"steps"',
      description: "steps 沿进度线依次勾选步骤，constellation 从中心星向各步骤绘制连线。",
    },
    {
      name: "durationMs",
      type: "number",
      defaultValue: "按步骤数与编排节奏自动推导",
      description: "播放窗口时长上限（毫秒），超时回到静态完成态。",
    },
    {
      name: "useTurnCelebration",
      type: "hook",
      defaultValue: "—",
      description:
        "useTurnCelebration({ turnId, completedAt, durationMs }) → { shouldPlay, markPlayed }，供自建庆祝视觉复用同一套播放裁决。",
    },
  ],
  accessibility: [
    "步骤以有序列表呈现。读屏软件可以读取步骤名称，装饰性的连线和星光对读屏软件隐藏。",
    "系统开启减弱动态效果时，组件直接显示完成状态。",
  ],
};
