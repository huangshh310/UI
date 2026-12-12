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
    "一次性回合庆祝编排：编号步骤徽章错峰点亮成勾选并升起余烬粒子，或星座网络自中枢逐段描画连线；仅 4 秒新鲜窗口内的回合播放，按 turnId 防重播，纯 CSS 零 rAF。",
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
      name: "两种变体总览与静态完成态对照",
      description:
        "steps 与 constellation 两种变体的播放中样貌，与静态完成态并排对照——播放结束后常驻的就是静态完成态，全程无跳变。",
      file: "turn-celebration/basic.tsx",
      Demo: TurnCelebrationBasicDemo,
    },
    {
      slug: "interactive",
      name: "模拟一次回合完成：一次性语义验证",
      description:
        "点击「完成回合」播放庆祝；折叠再展开（React 重挂载）或中途切换变体，同一 turnId 都不会重播——一次性语义的核心。",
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
        "回合唯一 id。播放记录按 id 跨挂载记忆：同一 id 重挂载（标签页切换、会话窗口重排）不会重播，这是「一次性」语义的核心。复用同一组件实例于新回合时以 key={turnId} 强制重挂载。",
    },
    {
      name: "completedAt",
      type: "number",
      defaultValue: "undefined",
      description:
        "回合完成时刻（毫秒时间戳）。只有完成于 4 秒新鲜度窗口内的回合才播放；缺省、更久之前或未来时刻（时钟偏移）直接呈现静态完成态。",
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
      description:
        "steps：编号徽章点亮成勾选并升起余烬；constellation：星座网络自底部中枢逐段描画连线、星光散布。",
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
    "步骤状态完全由文本承载：清单使用 <ol> 列表语义，庆祝动画层（粒子、连线、星光）装饰性 aria-hidden。",
    "prefers-reduced-motion 下跳过全部庆祝动画，步骤直接呈现完成态——静态帧与动画收尾完全一致，无信息损失。",
    "纯 CSS 关键帧驱动（零 rAF、零 JS 粒子循环）：多实例共存没有共享时钟开销，后台标签页由浏览器自动暂停动画。",
    "一次性语义：播放记录按 turnId 跨挂载记忆，重开旧会话时回合早已冷却（超过 4 秒新鲜窗口），保持安静不打扰。",
  ],
};
